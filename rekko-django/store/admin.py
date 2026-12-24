from django.contrib import admin, messages
from django.core.mail import send_mail
from django.utils import timezone
from django.utils.html import format_html
from .models import (
    Category,
    Coupon,
    DisplayAnimation,
    EmailBroadcast,
    FirmwareUpdate,
    NotificationPreset,
    Order,
    OrderItem,
    Product,
    SiteSettings,
    SiteVisit,
    SoundProfile,
    UserRequirement,
    WaitlistSignup,
)

admin.site.site_header = "CokeBuddy Admin"
admin.site.site_title = "CokeBuddy Store Admin"
admin.site.index_title = "CokeBuddy Control Center"


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "stock", "is_featured", "is_coming_soon")
    list_filter = ("category", "is_featured", "is_coming_soon")
    search_fields = ("name", "tagline")
    prepopulated_fields = {"slug": ("name",)}


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product_name", "color", "quantity", "unit_price")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "full_name",
        "payment_method",
        "payment_status",
        "order_status",
        "total_amount",
        "created_at",
    )
    list_filter = ("order_status", "payment_method", "payment_status", "created_at")
    list_editable = ("order_status", "payment_status")
    search_fields = ("full_name", "email", "transaction_id")
    inlines = [OrderItemInline]


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ("code", "free_shipping", "discount_percent", "active")
    list_editable = ("active",)


@admin.register(WaitlistSignup)
class WaitlistSignupAdmin(admin.ModelAdmin):
    list_display = ("email", "product_interest", "created_at")
    search_fields = ("email",)


@admin.register(SiteVisit)
class SiteVisitAdmin(admin.ModelAdmin):
    list_display = ("path", "ip_address", "session_key", "visited_at")
    list_filter = ("path", "visited_at")
    search_fields = ("path", "ip_address", "session_key")
    readonly_fields = ("path", "session_key", "ip_address", "user_agent", "visited_at")

    def has_add_permission(self, request):
        return False


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Branding & Theme", {
            "fields": ("site_name", "default_theme", "primary_accent_color", "background_color"),
        }),
        ("Typography (Fonts)", {
            "fields": ("display_font", "body_font"),
        }),
        ("Homepage Content", {
            "fields": ("announcement_text", "hero_headline", "hero_subtext"),
        }),
        ("Feature Toggles & Contact", {
            "fields": ("enable_easter_egg", "enable_waitlist", "enable_cod", "enable_sound_studio", "support_email"),
        }),
    )

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


def _dispatch_broadcast(broadcast):
    emails = set()
    if broadcast.audience in ("WAITLIST", "ALL"):
        emails.update(WaitlistSignup.objects.values_list("email", flat=True))
    if broadcast.audience in ("CUSTOMERS", "ALL"):
        emails.update(Order.objects.values_list("email", flat=True))

    recipient_list = [e for e in emails if e]
    if recipient_list:
        send_mail(
            subject=broadcast.subject,
            message=broadcast.message,
            from_email=None,
            recipient_list=recipient_list,
            fail_silently=True,
        )
    broadcast.recipients_count = len(recipient_list)
    broadcast.sent_at = timezone.now()
    broadcast.save(update_fields=["recipients_count", "sent_at"])
    return len(recipient_list)


@admin.register(EmailBroadcast)
class EmailBroadcastAdmin(admin.ModelAdmin):
    list_display = ("subject", "audience", "recipients_count", "sent_at", "created_at")
    readonly_fields = ("recipients_count", "sent_at", "created_at")
    actions = ["send_selected_broadcasts"]

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if not obj.sent_at:
            count = _dispatch_broadcast(obj)
            messages.success(request, f"Email update sent to {count} recipient(s).")

    @admin.action(description="Send selected email updates now")
    def send_selected_broadcasts(self, request, queryset):
        total = 0
        for obj in queryset:
            total += _dispatch_broadcast(obj)
        self.message_user(request, f"Dispatched {queryset.count()} update(s) to {total} total recipient(s).")


@admin.register(SoundProfile)
class SoundProfileAdmin(admin.ModelAdmin):
    list_display = ("name", "sound_type", "synth_tone", "is_default", "is_active", "audio_preview")
    list_filter = ("sound_type", "is_active", "is_default")
    list_editable = ("is_default", "is_active")
    search_fields = ("name",)

    def audio_preview(self, obj):
        if obj.audio_file:
            return format_html(
                '<audio controls preload="none" style="height:30px; max-width:210px;"><source src="{}"></audio>',
                obj.audio_file.url,
            )
        return format_html('<span style="font-family:monospace;font-size:11px;opacity:0.7;">Synth: {}</span>', obj.synth_tone)

    audio_preview.short_description = "Preview"


@admin.register(FirmwareUpdate)
class FirmwareUpdateAdmin(admin.ModelAdmin):
    list_display = ("version", "title", "target_hardware", "is_mandatory", "is_active", "released_at")
    list_filter = ("is_active", "is_mandatory", "target_hardware")
    list_editable = ("is_active", "is_mandatory")
    search_fields = ("version", "title", "release_notes")


@admin.register(DisplayAnimation)
class DisplayAnimationAdmin(admin.ModelAdmin):
    list_display = ("name", "animation_key", "category", "fps", "preview_color", "is_active")
    list_filter = ("category", "is_active")
    list_editable = ("fps", "is_active")
    search_fields = ("name", "animation_key")
    prepopulated_fields = {"animation_key": ("name",)}


@admin.register(NotificationPreset)
class NotificationPresetAdmin(admin.ModelAdmin):
    list_display = ("app_type", "title", "message", "sound_preset", "eye_reaction", "is_active")
    list_filter = ("app_type", "is_active")
    list_editable = ("is_active",)
    search_fields = ("title", "message")


@admin.register(UserRequirement)
class UserRequirementAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "priority", "status", "user", "contact_email", "created_at")
    list_filter = ("status", "priority", "category", "created_at")
    list_editable = ("priority", "status")
    search_fields = ("title", "description", "contact_email", "user__username")
