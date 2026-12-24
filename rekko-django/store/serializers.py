from rest_framework import serializers
from .models import Coupon, Order, OrderItem, Product, WaitlistSignup


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "category_name",
            "tagline",
            "price",
            "compare_at_price",
            "stock",
            "colors",
            "accent_hex",
            "is_featured",
            "is_coming_soon",
        ]


class WaitlistSerializer(serializers.ModelSerializer):
    class Meta:
        model = WaitlistSignup
        fields = ["id", "email", "product_interest", "created_at"]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["product_name", "color", "quantity", "unit_price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "tracking_id",
            "full_name",
            "email",
            "payment_method",
            "payment_status",
            "order_status",
            "shipping_fee",
            "total_amount",
            "transaction_id",
            "items",
            "created_at",
        ]
