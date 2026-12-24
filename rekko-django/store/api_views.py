import uuid
from decimal import Decimal
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Coupon,
    DisplayAnimation,
    FirmwareUpdate,
    NotificationPreset,
    Order,
    OrderItem,
    Product,
    SiteSettings,
    SoundProfile,
    WaitlistSignup,
)
from .serializers import OrderSerializer, ProductSerializer, WaitlistSerializer


@api_view(["GET"])
def api_app_config(request):
    """Unified live sync endpoint for KIKU Buddy Mobile App (themes, GIFs, sounds, alerts, firmware)."""
    cfg = SiteSettings.get_solo()
    sounds = SoundProfile.objects.filter(is_active=True)
    anims = DisplayAnimation.objects.filter(is_active=True)
    notifs = NotificationPreset.objects.filter(is_active=True)
    firmware = FirmwareUpdate.objects.filter(is_active=True).order_by("-released_at")
    return Response({
        "site_settings": {
            "site_name": cfg.site_name,
            "default_theme": cfg.default_theme,
            "primary_accent_color": cfg.primary_accent_color,
            "background_color": cfg.background_color,
            "support_email": cfg.support_email,
        },
        "sounds": [
            {
                "id": s.id,
                "name": s.name,
                "sound_type": s.sound_type,
                "synth_tone": s.synth_tone,
                "audio_url": s.audio_file.url if s.audio_file else "",
            }
            for s in sounds
        ],
        "animations": [
            {
                "id": a.id,
                "name": a.name,
                "animation_key": a.animation_key,
                "category": a.category,
                "preview_color": a.preview_color,
            }
            for a in anims
        ],
        "notifications": [
            {
                "id": n.id,
                "app_type": n.app_type,
                "title": n.title,
                "message": n.message,
                "eye_reaction": n.eye_reaction,
            }
            for n in notifs
        ],
        "firmware": [
            {
                "id": f.id,
                "version": f.version,
                "title": f.title,
                "release_notes": f.release_notes,
            }
            for f in firmware[:5]
        ],
    })


@api_view(["GET"])
def api_product_list(request):
    products = Product.objects.select_related("category").all()
    return Response(ProductSerializer(products, many=True).data)


@api_view(["GET"])
def api_sound_list(request):
    sounds = SoundProfile.objects.filter(is_active=True)
    data = [
        {
            "id": s.id,
            "name": s.name,
            "sound_type": s.sound_type,
            "sound_type_label": s.get_sound_type_display(),
            "audio_url": s.audio_file.url if s.audio_file else "",
            "synth_tone": s.synth_tone,
            "is_default": s.is_default,
        }
        for s in sounds
    ]
    return Response(data)


@api_view(["POST"])
def api_waitlist_signup(request):
    email = (request.data.get("email") or "").strip().lower()
    interest = request.data.get("product_interest") or "REKKO Merch / Kiki"
    if not email or "@" not in email:
        return Response({"message": "Please enter a valid email."}, status=status.HTTP_400_BAD_REQUEST)

    obj, created = WaitlistSignup.objects.get_or_create(
        email=email, defaults={"product_interest": interest}
    )
    msg = "You're on the waitlist!" if created else "You're already on the waitlist!"
    return Response({"message": msg, "entry": WaitlistSerializer(obj).data}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def api_validate_coupon(request):
    code = (request.data.get("code") or "").strip().upper()
    if not code:
        return Response({"valid": False, "message": "Coupon code required."}, status=400)

    coupon = Coupon.objects.filter(code=code, active=True).first()
    if not coupon:
        return Response({"valid": False, "message": "Invalid or expired coupon."}, status=404)

    return Response({
        "valid": True,
        "code": coupon.code,
        "free_shipping": coupon.free_shipping,
        "discount_percent": coupon.discount_percent,
        "message": f"Coupon {coupon.code} applied!",
    })


@api_view(["POST"])
def api_create_order(request):
    data = request.data
    items_data = data.get("items") or []
    if not items_data:
        return Response({"message": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

    required = ["full_name", "email", "phone", "address", "city", "postal_code"]
    for field in required:
        if not (data.get(field) or "").strip():
            return Response({"message": f"{field.replace('_', ' ').title()} is required."}, status=400)

    payment_method = data.get("payment_method", "COD")
    if payment_method not in ("COD", "UPI", "TEST_GATEWAY"):
        payment_method = "COD"

    coupon_code = (data.get("coupon_code") or "").strip().upper()
    coupon = Coupon.objects.filter(code=coupon_code, active=True).first() if coupon_code else None

    with transaction.atomic():
        subtotal = Decimal("0.00")
        order_items = []

        for entry in items_data:
            product = Product.objects.filter(slug=entry.get("slug")).first()
            if not product:
                return Response({"message": f"Product not found: {entry.get('slug')}"}, status=404)
            qty = max(1, int(entry.get("quantity", 1)))
            if product.stock < qty:
                return Response({"message": f"Insufficient stock for {product.name}."}, status=400)

            product.stock -= qty
            product.save(update_fields=["stock"])
            subtotal += product.price * qty
            order_items.append((product, entry.get("color", "Default"), qty))

        discount = Decimal("0.00")
        if coupon and coupon.discount_percent > 0:
            discount = (subtotal * Decimal(coupon.discount_percent)) / Decimal("100")

        free_shipping = subtotal >= Decimal("5000") or (coupon and coupon.free_shipping)
        shipping_fee = Decimal("0.00") if free_shipping else Decimal("250.00")
        total = max(Decimal("0.00"), subtotal - discount + shipping_fee)

        custom_tx = (data.get("transaction_id") or "").strip()
        if payment_method == "TEST_GATEWAY":
            tx_id = f"TEST_{uuid.uuid4().hex[:10].upper()}"
            pay_status = "PAID"
        elif payment_method == "UPI":
            tx_id = custom_tx or f"UPI_{uuid.uuid4().hex[:8].upper()}"
            pay_status = "UNPAID"
        else:
            tx_id = ""
            pay_status = "UNPAID"

        order = Order.objects.create(
            user=request.user if request.user.is_authenticated else None,
            full_name=data["full_name"].strip(),
            email=data["email"].strip(),
            phone=data["phone"].strip(),
            address=data["address"].strip(),
            city=data["city"].strip(),
            postal_code=data["postal_code"].strip(),
            payment_method=payment_method,
            payment_status=pay_status,
            transaction_id=tx_id,
            coupon_code=coupon.code if coupon else "",
            shipping_fee=shipping_fee,
            total_amount=total,
        )

        for product, color, qty in order_items:
            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                color=color,
                quantity=qty,
                unit_price=product.price,
            )

    from .emails import send_order_confirmation_email
    base_url = request.build_absolute_uri("/").rstrip("/")
    send_order_confirmation_email(order, base_url=base_url)

    return Response({"order": OrderSerializer(order).data}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def api_auth_me(request):
    if not request.user.is_authenticated:
        return Response({"authenticated": False, "user": None})
    return Response({
        "authenticated": True,
        "user": {"id": request.user.id, "username": request.user.username, "email": request.user.email, "is_staff": request.user.is_staff},
    })


@api_view(["POST"])
def api_auth_login(request):
    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""
    user = authenticate(request, username=username, password=password)
    if not user:
        return Response({"detail": "Invalid username or password."}, status=status.HTTP_401_UNAUTHORIZED)
    login(request, user)
    return Response({"authenticated": True, "user": {"id": user.id, "username": user.username, "is_staff": user.is_staff}})


@api_view(["POST"])
def api_auth_signup(request):
    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""
    email = (request.data.get("email") or "").strip()
    if len(username) < 3 or len(password) < 6:
        return Response({"detail": "Username (min 3) and password (min 6) required."}, status=status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(username=username).exists():
        return Response({"detail": "Username already taken."}, status=status.HTTP_400_BAD_REQUEST)
    user = User.objects.create_user(username=username, email=email, password=password)
    login(request, user)
    return Response({"authenticated": True, "user": {"id": user.id, "username": user.username, "is_staff": user.is_staff}}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def api_auth_logout(request):
    logout(request)
    return Response({"authenticated": False})
