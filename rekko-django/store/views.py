from datetime import timedelta
from decimal import Decimal, InvalidOperation
from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth import login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.db import connection
from django.db.models import Sum
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.utils.text import slugify
from django.views.decorators.http import require_POST

from .models import (
    Category,
    Coupon,
    DisplayAnimation,
    EmailBroadcast,
    FirmwareUpdate,
    NotificationPreset,
    Order,
    Product,
    SiteSettings,
    SiteVisit,
    SoundProfile,
    UserRequirement,
    WaitlistSignup,
)


def home(request):
    qs = Product.objects.exclude(category__slug__in=["merch", "apparel"])
    featured = qs.filter(is_featured=True, is_coming_soon=False).first()
    active_products = qs.filter(is_coming_soon=False).order_by("-is_featured", "-created_at")
    coming_soon = qs.filter(is_coming_soon=True).order_by("-created_at")
    sounds = SoundProfile.objects.filter(is_active=True)
    return render(request, "store/home.html", {
        "featured": featured,
        "products": active_products,
        "coming_soon": coming_soon,
        "sounds": sounds,
    })


def product_detail(request, slug):
    product = get_object_or_404(Product, slug=slug)
    related = Product.objects.filter(is_coming_soon=False).exclude(id=product.id)[:3]
    return render(request, "store/product_detail.html", {
        "product": product,
        "related": related,
    })


def cart_view(request):
    return render(request, "store/cart.html")


def track_order_view(request):
    order = None
    error = ""
    order_id_raw = (request.GET.get("order_id") or "").strip().lstrip("#")
    contact = (request.GET.get("contact") or "").strip().lower()

    if order_id_raw or contact:
        if not order_id_raw or not contact:
            error = "Please enter both your Order # / Tracking ID and your Email or Phone."
        else:
            qs = Order.objects.prefetch_related("items")
            if order_id_raw.isdigit():
                candidate = qs.filter(id=int(order_id_raw)).first()
            else:
                candidate = qs.filter(tracking_id__iexact=order_id_raw).first()
            if candidate and (
                candidate.email.strip().lower() == contact
                or candidate.phone.strip().lower() == contact
            ):
                order = candidate
            else:
                error = "No matching order found. Double-check your Order # / Tracking ID and Email/Phone."

    return render(
        request,
        "store/track_order.html",
        {
            "order": order,
            "error": error,
            "order_id_raw": order_id_raw,
            "contact": request.GET.get("contact", ""),
        },
    )


def checkout_view(request):
    return render(request, "store/checkout.html")


def order_confirmation(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    return render(request, "store/order_confirmation.html", {"order": order})


def policies_view(request):
    return render(request, "store/policies.html")


def hardware_studio(request):
    sounds = SoundProfile.objects.filter(is_active=True)
    return render(request, "store/hardware.html", {"sounds": sounds})


def health_check(request):
    """Database & app health check endpoint for Render/cloud hosting."""
    db_ok = True
    try:
        connection.ensure_connection()
    except Exception:
        db_ok = False
    cfg = SiteSettings.get_solo()
    return JsonResponse(
        {"status": "ok" if db_ok else "degraded", "database": "connected" if db_ok else "error", "site": cfg.site_name},
        status=200 if db_ok else 503,
    )


def signup_view(request):
    if request.user.is_authenticated:
        return redirect("profile")
    form = UserCreationForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        login(request, user)
        messages.success(request, "Welcome to CokeBuddy!")
        return redirect("profile")
    return render(request, "store/signup.html", {"form": form})


def login_view(request):
    if request.user.is_authenticated:
        return redirect("profile")
    form = AuthenticationForm(request, data=request.POST or None)
    if request.method == "POST" and form.is_valid():
        login(request, form.get_user())
        next_url = request.POST.get("next") or request.GET.get("next")
        if next_url and next_url.startswith("/"):
            return redirect(next_url)
        return redirect("profile")
    return render(request, "store/login.html", {"form": form})


def logout_view(request):
    logout(request)
    return redirect("home")


@login_required
def profile_view(request):
    orders = Order.objects.filter(user=request.user).prefetch_related("items").order_by("-created_at")
    return render(request, "store/profile.html", {"orders": orders})


def _parse_decimal(raw, default=Decimal("0.00")):
    try:
        return Decimal(str(raw).strip())
    except (InvalidOperation, ValueError, TypeError):
        return default


def _unique_slug(name):
    base = slugify(name) or "product"
    slug = base
    idx = 2
    while Product.objects.filter(slug=slug).exists():
        slug = f"{base}-{idx}"
        idx += 1
    return slug


def _owner_redirect(tab="products"):
    return redirect(f"{reverse('owner_dashboard')}?tab={tab}")


@staff_member_required(login_url="/accounts/login/")
def owner_dashboard(request):
    products = Product.objects.select_related("category").order_by("-created_at")
    categories = Category.objects.order_by("name")
    orders = Order.objects.prefetch_related("items").order_by("-created_at")
    coupons = Coupon.objects.order_by("-id")
    waitlist = WaitlistSignup.objects.order_by("-created_at")[:50]
    sounds = SoundProfile.objects.order_by("-is_default", "sound_type", "name")
    firmware_updates = FirmwareUpdate.objects.order_by("-released_at")
    animations = DisplayAnimation.objects.order_by("category", "name")
    notifications = NotificationPreset.objects.order_by("-created_at")
    requirements = UserRequirement.objects.order_by("-created_at")
    site_cfg = SiteSettings.get_solo()
    broadcasts = EmailBroadcast.objects.order_by("-created_at")[:15]

    today = timezone.localdate()
    visit_days = []
    max_day_visits = 1
    for offset in range(6, -1, -1):
        d = today - timedelta(days=offset)
        cnt = SiteVisit.objects.filter(visited_at__date=d).count()
        max_day_visits = max(max_day_visits, cnt)
        visit_days.append({"label": d.strftime("%d %b"), "count": cnt})
    for row in visit_days:
        row["pct"] = int((row["count"] / max_day_visits) * 100) if row["count"] else 4

    total_revenue = orders.exclude(order_status="CANCELLED").aggregate(total=Sum("total_amount"))["total"] or Decimal("0.00")
    stats = {
        "total_products": products.count(),
        "in_stock": products.filter(stock__gt=0, is_coming_soon=False).count(),
        "sold_out": products.filter(stock=0, is_coming_soon=False).count(),
        "total_orders": orders.count(),
        "pending_orders": orders.filter(order_status="PENDING").count(),
        "total_revenue": total_revenue,
        "total_visits": SiteVisit.objects.count(),
        "waitlist_count": WaitlistSignup.objects.count(),
    }
    return render(
        request,
        "store/owner_dashboard.html",
        {
            "active_tab": request.GET.get("tab", "products"),
            "products": products,
            "categories": categories,
            "orders": orders,
            "coupons": coupons,
            "waitlist": waitlist,
            "sounds": sounds,
            "firmware_updates": firmware_updates,
            "animations": animations,
            "notifications": notifications,
            "requirements": requirements,
            "site_cfg": site_cfg,
            "broadcasts": broadcasts,
            "visit_days": visit_days,
            "stats": stats,
            "status_choices": Order.STATUS_CHOICES,
            "sound_types": SoundProfile.TYPE_CHOICES,
            "synth_choices": SoundProfile.SYNTH_CHOICES,
            "anim_categories": DisplayAnimation.CATEGORY_CHOICES,
            "app_choices": NotificationPreset.APP_CHOICES,
            "req_statuses": UserRequirement.STATUS_CHOICES,
            "theme_choices": SiteSettings.THEME_CHOICES,
            "display_fonts": SiteSettings.DISPLAY_FONT_CHOICES,
            "body_fonts": SiteSettings.BODY_FONT_CHOICES,
            "audience_choices": EmailBroadcast.AUDIENCE_CHOICES,
        },
    )


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_product_create(request):
    name = (request.POST.get("name") or "").strip()
    if not name:
        messages.error(request, "Product name is required.")
        return redirect("owner_dashboard")

    category_id = request.POST.get("category")
    category = Category.objects.filter(id=category_id).first() or Category.objects.first()
    if not category:
        category = Category.objects.create(name="Smart Buddies", slug="buddies")

    price = _parse_decimal(request.POST.get("price"), Decimal("999.00"))
    compare_raw = (request.POST.get("compare_at_price") or "").strip()
    compare_at = _parse_decimal(compare_raw) if compare_raw else None
    try:
        stock = max(0, int(request.POST.get("stock") or 25))
    except ValueError:
        stock = 25

    product = Product.objects.create(
        category=category,
        name=name,
        slug=_unique_slug(name),
        tagline=(request.POST.get("tagline") or "").strip(),
        description=(request.POST.get("description") or "").strip(),
        features=(request.POST.get("features") or "").strip(),
        tech_specs=(request.POST.get("tech_specs") or "").strip(),
        price=price,
        compare_at_price=compare_at,
        stock=stock,
        colors=(request.POST.get("colors") or "Ink Black,Vermilion Red,Cobalt Blue").strip(),
        accent_hex=(request.POST.get("accent_hex") or "#ED4027").strip(),
        image=request.FILES.get("image"),
        is_featured=bool(request.POST.get("is_featured")),
        is_coming_soon=bool(request.POST.get("is_coming_soon")),
    )
    messages.success(request, f"Added '{product.name}' to your store catalog.")
    return redirect("owner_dashboard")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_product_update(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    name = (request.POST.get("name") or "").strip()
    if name:
        product.name = name
    if "price" in request.POST:
        product.price = _parse_decimal(request.POST.get("price"), product.price)
    if "stock" in request.POST:
        try:
            product.stock = max(0, int(request.POST.get("stock")))
        except (ValueError, TypeError):
            pass
    product.is_coming_soon = bool(request.POST.get("is_coming_soon"))
    product.is_featured = bool(request.POST.get("is_featured"))
    if request.FILES.get("image"):
        product.image = request.FILES["image"]
    product.save()
    messages.success(request, f"Updated '{product.name}'.")
    return redirect("owner_dashboard")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_toggle_availability(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    if product.stock > 0 and not product.is_coming_soon:
        product.stock = 0
        messages.info(request, f"Marked '{product.name}' as Sold Out.")
    else:
        product.stock = max(product.stock, 25)
        product.is_coming_soon = False
        messages.success(request, f"Marked '{product.name}' as Available (Stock: {product.stock}).")
    product.save(update_fields=["stock", "is_coming_soon"])
    return redirect("owner_dashboard")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_product_delete(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    name = product.name
    product.delete()
    messages.info(request, f"Deleted '{name}'.")
    return redirect("owner_dashboard")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_order_update(request, order_id):
    order = get_object_or_404(Order, id=order_id)
    old_status = order.order_status
    new_status = request.POST.get("order_status")
    valid_statuses = {code for code, _ in Order.STATUS_CHOICES}
    if new_status in valid_statuses:
        order.order_status = new_status
    new_payment = request.POST.get("payment_status")
    if new_payment in ("UNPAID", "PAID"):
        order.payment_status = new_payment
    order.save(update_fields=["order_status", "payment_status"])
    if order.order_status != old_status:
        from .emails import send_order_status_email
        send_order_status_email(order, base_url=request.build_absolute_uri("/").rstrip("/"))
    messages.success(request, f"Order #{order.id} ({order.tracking_id}) updated ({order.order_status} · {order.payment_status}).")
    return _owner_redirect("orders")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_coupon_create(request):
    code = (request.POST.get("code") or "").strip().upper()
    if not code:
        messages.error(request, "Coupon code is required.")
        return _owner_redirect("coupons")
    try:
        discount = max(0, min(100, int(request.POST.get("discount_percent") or 0)))
    except ValueError:
        discount = 0
    Coupon.objects.update_or_create(
        code=code,
        defaults={
            "discount_percent": discount,
            "free_shipping": bool(request.POST.get("free_shipping")),
            "active": True,
        },
    )
    messages.success(request, f"Saved coupon '{code}'.")
    return _owner_redirect("coupons")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_coupon_toggle(request, coupon_id):
    coupon = get_object_or_404(Coupon, id=coupon_id)
    coupon.active = not coupon.active
    coupon.save(update_fields=["active"])
    messages.info(request, f"Coupon '{coupon.code}' is now {'Active' if coupon.active else 'Paused'}.")
    return _owner_redirect("coupons")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_coupon_delete(request, coupon_id):
    coupon = get_object_or_404(Coupon, id=coupon_id)
    code = coupon.code
    coupon.delete()
    messages.info(request, f"Deleted coupon '{code}'.")
    return _owner_redirect("coupons")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_sound_create(request):
    name = (request.POST.get("name") or "").strip()
    if name:
        SoundProfile.objects.create(
            name=name,
            sound_type=request.POST.get("sound_type", "NOTIFICATION"),
            synth_tone=request.POST.get("synth_tone", "chime"),
            audio_file=request.FILES.get("audio_file"),
            is_active=True,
        )
        messages.success(request, f"Added sound '{name}'.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_sound_delete(request, sound_id):
    sound = get_object_or_404(SoundProfile, id=sound_id)
    sound.delete()
    messages.info(request, "Sound profile removed.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_firmware_create(request):
    version = (request.POST.get("version") or "").strip()
    title = (request.POST.get("title") or "").strip()
    if version and title:
        FirmwareUpdate.objects.update_or_create(
            version=version,
            defaults={
                "title": title,
                "target_hardware": (request.POST.get("target_hardware") or "ESP32-C3 + SSD1306").strip(),
                "release_notes": (request.POST.get("release_notes") or "").strip(),
                "is_mandatory": bool(request.POST.get("is_mandatory")),
                "is_active": True,
            },
        )
        messages.success(request, f"Published firmware {version}.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_firmware_delete(request, fw_id):
    get_object_or_404(FirmwareUpdate, id=fw_id).delete()
    messages.info(request, "Firmware update removed.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_animation_create(request):
    name = (request.POST.get("name") or "").strip()
    if name:
        key = slugify(request.POST.get("animation_key") or name) or "anim"
        DisplayAnimation.objects.update_or_create(
            animation_key=key,
            defaults={
                "name": name,
                "category": request.POST.get("category", "VIDEO_LOOP"),
                "preview_color": (request.POST.get("preview_color") or "#22D3EE").strip(),
                "is_active": True,
            },
        )
        messages.success(request, f"Saved animation '{name}'.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_animation_delete(request, anim_id):
    get_object_or_404(DisplayAnimation, id=anim_id).delete()
    messages.info(request, "Display animation removed.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_notification_create(request):
    title = (request.POST.get("title") or "").strip()
    msg = (request.POST.get("message") or "").strip()
    if title and msg:
        NotificationPreset.objects.create(
            app_type=request.POST.get("app_type", "WHATSAPP"),
            title=title,
            message=msg,
            eye_reaction=request.POST.get("eye_reaction", "happy"),
            is_active=True,
        )
        messages.success(request, f"Added notification preset '{title}'.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_notification_delete(request, notif_id):
    get_object_or_404(NotificationPreset, id=notif_id).delete()
    messages.info(request, "Notification preset removed.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_requirement_update(request, req_id):
    req = get_object_or_404(UserRequirement, id=req_id)
    new_status = request.POST.get("status")
    if new_status in {c for c, _ in UserRequirement.STATUS_CHOICES}:
        req.status = new_status
        req.save(update_fields=["status"])
        messages.success(request, f"Requirement '{req.title}' marked {req.get_status_display()}.")
    return _owner_redirect("hardware")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_settings_save(request):
    cfg = SiteSettings.get_solo()
    cfg.site_name = (request.POST.get("site_name") or "CokeBuddy").strip()
    cfg.default_theme = request.POST.get("default_theme", cfg.default_theme)
    cfg.primary_accent_color = (request.POST.get("primary_accent_color") or "#ED4027").strip()
    cfg.background_color = (request.POST.get("background_color") or "#FEF5E1").strip()
    cfg.display_font = request.POST.get("display_font", cfg.display_font)
    cfg.body_font = request.POST.get("body_font", cfg.body_font)
    cfg.hero_subtext = (request.POST.get("hero_subtext") or cfg.hero_subtext).strip()
    cfg.support_email = (request.POST.get("support_email") or cfg.support_email).strip()
    cfg.enable_easter_egg = bool(request.POST.get("enable_easter_egg"))
    cfg.enable_waitlist = bool(request.POST.get("enable_waitlist"))
    cfg.enable_cod = bool(request.POST.get("enable_cod"))
    cfg.enable_sound_studio = bool(request.POST.get("enable_sound_studio"))
    cfg.save()
    messages.success(request, "Website theme & feature settings saved.")
    return _owner_redirect("settings")


@staff_member_required(login_url="/accounts/login/")
@require_POST
def owner_broadcast_create(request):
    subject = (request.POST.get("subject") or "").strip()
    message = (request.POST.get("message") or "").strip()
    audience = request.POST.get("audience", "ALL")
    if subject and message:
        waitlist_count = WaitlistSignup.objects.count()
        cust_count = Order.objects.values("email").distinct().count()
        count = waitlist_count if audience == "WAITLIST" else cust_count if audience == "CUSTOMERS" else (waitlist_count + cust_count)
        EmailBroadcast.objects.create(
            subject=subject,
            message=message,
            audience=audience,
            recipients_count=count,
            sent_at=timezone.now(),
        )
        messages.success(request, f"Email broadcast '{subject}' logged for {count} recipient(s).")
    return _owner_redirect("settings")
