from django.urls import path
from . import api_views, views

urlpatterns = [
    # Storefront pages
    path("", views.home, name="home"),
    path("product/<slug:slug>/", views.product_detail, name="product_detail"),
    path("cart/", views.cart_view, name="cart"),
    path("checkout/", views.checkout_view, name="checkout"),
    path("order/<int:order_id>/confirmation/", views.order_confirmation, name="order_confirmation"),
    path("track-order/", views.track_order_view, name="track_order"),
    path("policies/", views.policies_view, name="policies"),
    path("hardware/", views.hardware_studio, name="hardware_studio"),
    path("health/", views.health_check, name="health_check"),

    # Owner Store Manager (Single Unified Admin Panel)
    path("owner/", views.owner_dashboard, name="owner_dashboard"),
    path("owner/product/create/", views.owner_product_create, name="owner_product_create"),
    path("owner/product/<int:product_id>/update/", views.owner_product_update, name="owner_product_update"),
    path("owner/product/<int:product_id>/toggle-availability/", views.owner_toggle_availability, name="owner_toggle_availability"),
    path("owner/product/<int:product_id>/delete/", views.owner_product_delete, name="owner_product_delete"),
    path("owner/order/<int:order_id>/status/", views.owner_order_update, name="owner_order_update"),
    path("owner/coupon/create/", views.owner_coupon_create, name="owner_coupon_create"),
    path("owner/coupon/<int:coupon_id>/toggle/", views.owner_coupon_toggle, name="owner_coupon_toggle"),
    path("owner/coupon/<int:coupon_id>/delete/", views.owner_coupon_delete, name="owner_coupon_delete"),
    path("owner/sound/create/", views.owner_sound_create, name="owner_sound_create"),
    path("owner/sound/<int:sound_id>/delete/", views.owner_sound_delete, name="owner_sound_delete"),
    path("owner/firmware/create/", views.owner_firmware_create, name="owner_firmware_create"),
    path("owner/firmware/<int:fw_id>/delete/", views.owner_firmware_delete, name="owner_firmware_delete"),
    path("owner/animation/create/", views.owner_animation_create, name="owner_animation_create"),
    path("owner/animation/<int:anim_id>/delete/", views.owner_animation_delete, name="owner_animation_delete"),
    path("owner/notification/create/", views.owner_notification_create, name="owner_notification_create"),
    path("owner/notification/<int:notif_id>/delete/", views.owner_notification_delete, name="owner_notification_delete"),
    path("owner/requirement/<int:req_id>/status/", views.owner_requirement_update, name="owner_requirement_update"),
    path("owner/settings/save/", views.owner_settings_save, name="owner_settings_save"),
    path("owner/broadcast/create/", views.owner_broadcast_create, name="owner_broadcast_create"),

    # Authentication & Profile
    path("accounts/signup/", views.signup_view, name="signup"),
    path("accounts/login/", views.login_view, name="login"),
    path("accounts/logout/", views.logout_view, name="logout"),
    path("accounts/profile/", views.profile_view, name="profile"),

    # DRF API Endpoints
    path("api/auth/me/", api_views.api_auth_me, name="api_auth_me"),
    path("api/auth/login/", api_views.api_auth_login, name="api_auth_login"),
    path("api/auth/signup/", api_views.api_auth_signup, name="api_auth_signup"),
    path("api/auth/logout/", api_views.api_auth_logout, name="api_auth_logout"),
    path("api/app-config/", api_views.api_app_config, name="api_app_config"),
    path("api/products/", api_views.api_product_list, name="api_products"),
    path("api/sounds/", api_views.api_sound_list, name="api_sounds"),
    path("api/waitlist/", api_views.api_waitlist_signup, name="api_waitlist"),
    path("api/coupons/validate/", api_views.api_validate_coupon, name="api_validate_coupon"),
    path("api/orders/", api_views.api_create_order, name="api_create_order"),
]
