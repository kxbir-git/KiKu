from django.conf import settings
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=80)
    slug = models.SlugField(unique=True)

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="products")
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    features = models.TextField(blank=True, help_text="One feature per line")
    tech_specs = models.TextField(blank=True, help_text="One spec per line")
    price = models.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    stock = models.PositiveIntegerField(default=25)
    colors = models.CharField(
        max_length=200,
        default="Vermilion Red,Cobalt Blue,Amber Yellow,Ink Black",
        help_text="Comma-separated color options",
    )
    image = models.ImageField(upload_to="products/", blank=True, null=True)
    accent_hex = models.CharField(max_length=16, default="#ED4027")
    is_featured = models.BooleanField(default=False)
    is_coming_soon = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def color_list(self):
        return [c.strip() for c in self.colors.split(",") if c.strip()]

    def feature_list(self):
        return [f.strip() for f in self.features.splitlines() if f.strip()]

    def spec_list(self):
        return [s.strip() for s in self.tech_specs.splitlines() if s.strip()]

    @property
    def image_url(self):
        if self.image:
            return self.image.url
        for ext in ("png", "jpg", "jpeg", "webp"):
            rel_path = f"products/{self.slug}.{ext}"
            if (settings.BASE_DIR / "static" / rel_path).exists():
                return f"{settings.STATIC_URL}{rel_path}"
        return ""

    def __str__(self):
        return self.name


class Coupon(models.Model):
    code = models.CharField(max_length=32, unique=True)
    free_shipping = models.BooleanField(default=True)
    discount_percent = models.PositiveIntegerField(default=0)
    active = models.BooleanField(default=True)

    def __str__(self):
        return self.code


class WaitlistSignup(models.Model):
    email = models.EmailField(unique=True)
    product_interest = models.CharField(max_length=120, default="REKKO Merch / Kiki")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.email} ({self.product_interest})"


class Order(models.Model):
    PAYMENT_CHOICES = [
        ("COD", "Cash on Delivery"),
        ("TEST_GATEWAY", "Test Payment Gateway (Razorpay/Stripe Sim)"),
    ]
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PROCESSING", "Processing"),
        ("SHIPPED", "Shipped"),
        ("DELIVERED", "Delivered"),
        ("CANCELLED", "Cancelled"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )
    full_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    address = models.TextField()
    city = models.CharField(max_length=80)
    postal_code = models.CharField(max_length=20)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES, default="COD")
    payment_status = models.CharField(max_length=20, default="UNPAID")
    transaction_id = models.CharField(max_length=80, blank=True)
    order_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    coupon_code = models.CharField(max_length=32, blank=True)
    shipping_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.full_name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    product_name = models.CharField(max_length=120)
    color = models.CharField(max_length=60, default="Default")
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    def line_total(self):
        return self.unit_price * self.quantity


class SiteVisit(models.Model):
    path = models.CharField(max_length=255)
    session_key = models.CharField(max_length=64, blank=True, db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=255, blank=True)
    visited_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-visited_at"]

    def __str__(self):
        return f"{self.path} ({self.visited_at:%Y-%m-%d %H:%M})"


class SiteSettings(models.Model):
    THEME_CHOICES = [
        ("ivory", "Warm Ivory (Default)"),
        ("red", "Vermilion Red"),
        ("blue", "Cobalt Blue"),
        ("ink", "Ink Black"),
    ]
    DISPLAY_FONT_CHOICES = [
        ("Archivo", "Archivo (Condensed Bold)"),
        ("Space Grotesk", "Space Grotesk"),
        ("Syne", "Syne"),
        ("Oswald", "Oswald"),
    ]
    BODY_FONT_CHOICES = [
        ("Inter", "Inter"),
        ("Poppins", "Poppins"),
        ("DM Sans", "DM Sans"),
        ("Plus Jakarta Sans", "Plus Jakarta Sans"),
    ]

    site_name = models.CharField(max_length=40, default="KIKU")
    default_theme = models.CharField(max_length=16, choices=THEME_CHOICES, default="ivory")
    primary_accent_color = models.CharField(max_length=16, default="#ED4027")
    background_color = models.CharField(max_length=16, default="#FEF5E1")
    display_font = models.CharField(max_length=40, choices=DISPLAY_FONT_CHOICES, default="Archivo")
    body_font = models.CharField(max_length=40, choices=BODY_FONT_CHOICES, default="Inter")

    announcement_text = models.CharField(
        max_length=180,
        default="Free delivery on orders over Rs. 5,000 · Cash on delivery available",
    )
    hero_headline = models.CharField(max_length=120, default="Tech with personality.")
    hero_subtext = models.CharField(
        max_length=255,
        default="KIKU makes everyday devices fun to use, and makes sure you stand out in public.",
    )

    enable_easter_egg = models.BooleanField(default=True, help_text="Show 'Type kiku' keyboard puzzle")
    enable_waitlist = models.BooleanField(default=True, help_text="Show Coming Soon & Waitlist section")
    enable_cod = models.BooleanField(default=True, help_text="Allow Cash on Delivery at checkout")
    enable_sound_studio = models.BooleanField(default=True, help_text="Show Notification Sounds & Call Ringtone preview")
    support_email = models.EmailField(default="Kikustore@gmail.com")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Website Theme & Feature Settings"
        verbose_name_plural = "Website Theme & Feature Settings"

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return f"{self.site_name} Settings ({self.default_theme} / {self.display_font})"


class EmailBroadcast(models.Model):
    AUDIENCE_CHOICES = [
        ("WAITLIST", "Waitlist Subscribers"),
        ("CUSTOMERS", "Past Order Customers"),
        ("ALL", "All (Waitlist + Customers)"),
    ]

    subject = models.CharField(max_length=160)
    message = models.TextField()
    audience = models.CharField(max_length=20, choices=AUDIENCE_CHOICES, default="ALL")
    recipients_count = models.PositiveIntegerField(default=0, editable=False)
    sent_at = models.DateTimeField(null=True, blank=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.subject} ({self.audience})"


class SoundProfile(models.Model):
    TYPE_CHOICES = [
        ("CALL_RINGTONE", "Call Ringtone"),
        ("NOTIFICATION", "Notification Sound"),
        ("ALARM", "Find My Keychain / Alert"),
    ]
    SYNTH_CHOICES = [
        ("classic_ring", "Classic Call Ring"),
        ("chime", "Soft Chime"),
        ("cyber_beep", "Cyber Beep"),
        ("pulse", "Double Pulse"),
    ]

    name = models.CharField(max_length=80)
    sound_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="NOTIFICATION")
    audio_file = models.FileField(
        upload_to="sounds/",
        blank=True,
        null=True,
        help_text="Upload .mp3, .wav, or .ogg (optional — uses built-in synth preset if empty)",
    )
    synth_tone = models.CharField(max_length=24, choices=SYNTH_CHOICES, default="chime")
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Notification Sound / Ringtone"
        verbose_name_plural = "Notification Sounds & Ringtones"
        ordering = ["-is_default", "sound_type", "name"]

    def __str__(self):
        return f"{self.name} ({self.get_sound_type_display()})"
