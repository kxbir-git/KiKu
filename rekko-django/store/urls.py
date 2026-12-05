from django.urls import path
from . import api_views, views

urlpatterns = [
    # Storefront pages
    path("", views.home, name="home"),
    path("product/<slug:slug>/", views.product_detail, name="product_detail"),
    path("cart/", views.cart_view, name="cart"),
    path("checkout/", views.checkout_view, name="checkout"),
    path("order/<int:order_id>/confirmation/", views.order_confirmation, name="order_confirmation"),
    path("hardware/", views.hardware_studio, name="hardware_studio"),

    # Authentication & Profile
    path("accounts/signup/", views.signup_view, name="signup"),
    path("accounts/login/", views.login_view, name="login"),
    path("accounts/logout/", views.logout_view, name="logout"),
    path("accounts/profile/", views.profile_view, name="profile"),

    # DRF API Endpoints
    path("api/products/", api_views.api_product_list, name="api_products"),
    path("api/sounds/", api_views.api_sound_list, name="api_sounds"),
    path("api/waitlist/", api_views.api_waitlist_signup, name="api_waitlist"),
    path("api/coupons/validate/", api_views.api_validate_coupon, name="api_validate_coupon"),
    path("api/orders/", api_views.api_create_order, name="api_create_order"),
]
