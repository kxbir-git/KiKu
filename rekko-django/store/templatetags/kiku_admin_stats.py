from datetime import timedelta
from django import template
from django.contrib.auth import get_user_model
from django.db.models import Sum
from django.utils import timezone
from store.models import (
    DisplayAnimation,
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

register = template.Library()
User = get_user_model()


@register.simple_tag
def get_kilu_dashboard_stats():
    today = timezone.now().date()
    total_visits = SiteVisit.objects.count()
    unique_visitors = SiteVisit.objects.values("session_key").distinct().count()
    today_visits = SiteVisit.objects.filter(visited_at__date=today).count()

    # 7-day visit series for dashboard chart
    daily_visits = []
    max_day = 1
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        cnt = SiteVisit.objects.filter(visited_at__date=day).count()
        if cnt > max_day:
            max_day = cnt
        daily_visits.append({"label": day.strftime("%a"), "count": cnt})

    for item in daily_visits:
        item["pct"] = max(8, int((item["count"] / max_day) * 100)) if item["count"] > 0 else 6

    total_orders = Order.objects.count()
    pending_orders = Order.objects.filter(order_status="PENDING").count()
    paid_orders = Order.objects.filter(payment_status="PAID").count()
    cod_orders = Order.objects.filter(payment_method="COD").count()
    revenue = Order.objects.aggregate(total=Sum("total_amount"))["total"] or 0

    return {
        "total_visits": total_visits,
        "unique_visitors": unique_visitors,
        "today_visits": today_visits,
        "daily_visits": daily_visits,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "paid_orders": paid_orders,
        "cod_orders": cod_orders,
        "revenue": revenue,
        "waitlist_count": WaitlistSignup.objects.count(),
        "products_count": Product.objects.count(),
        "sounds_count": SoundProfile.objects.filter(is_active=True).count(),
        "users_count": User.objects.count(),
        "active_updates_count": FirmwareUpdate.objects.filter(is_active=True).count(),
        "latest_update": FirmwareUpdate.objects.filter(is_active=True).first(),
        "active_animations_count": DisplayAnimation.objects.filter(is_active=True).count(),
        "animations": DisplayAnimation.objects.filter(is_active=True)[:6],
        "active_notifications_count": NotificationPreset.objects.filter(is_active=True).count(),
        "notifications": NotificationPreset.objects.filter(is_active=True)[:6],
        "open_requirements_count": UserRequirement.objects.exclude(status__in=["DONE", "REJECTED"]).count(),
        "recent_requirements": UserRequirement.objects.order_by("-created_at")[:5],
        "recent_orders": Order.objects.order_by("-created_at")[:6],
        "recent_waitlist": WaitlistSignup.objects.order_by("-created_at")[:5],
        "settings_obj": SiteSettings.get_solo(),
    }
