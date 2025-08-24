from rest_framework import serializers
from .models import Order, OrderItem, Promotion
from products.models import Product


class PromotionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promotion
        fields = [
            'id', 'name', 'code', 'percent', 'active', 'starts_at', 'ends_at',
            'max_uses', 'used_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['used_count', 'created_at', 'updated_at']

    def validate_percent(self, value):
        v = int(value or 0)
        if v < 1 or v > 100:
            raise serializers.ValidationError('Percent must be between 1 and 100')
        return v

    def validate_max_uses(self, value):
        v = int(value) if value is not None else None
        if v is None:
            raise serializers.ValidationError('Max uses is required')
        if v < 1:
            raise serializers.ValidationError('Max uses must be >= 1')
        return v

    def validate_code(self, value):
        return str(value or '').strip().upper()


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source="product", allow_null=True, required=False
    )

    class Meta:
        model = OrderItem
        fields = [
            "id", "product_id", "product", "product_title", "unit_price", "qty",
            "variant_key", "selected_options", "sku", "image_url",
        ]
        read_only_fields = ["product"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            "id", "user", "name", "email", "address", "city", "country", "zip",
            "status", "payment_method", "promo_code",
            "subtotal", "discount", "total",
            "created_at", "updated_at",
            "items",
        ]
        read_only_fields = ["user", "created_at", "updated_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        order = Order.objects.create(**validated_data)
        # Increment promo usage if valid (atomic, capped by max_uses)
        from django.db.models import F
        code = (order.promo_code or '').strip()
        if code:
            promo = Promotion.objects.filter(code__iexact=code).first()
            if promo and promo.is_valid_now():
                updated = Promotion.objects.filter(pk=promo.pk, used_count__lt=F('max_uses')).update(used_count=F('used_count') + 1)
        for item in items_data:
            OrderItem.objects.create(order=order, **item)
        return order

    def update(self, instance, validated_data):
        # Allow updating status and basic fields; items not patched here for simplicity
        items_data = validated_data.pop("items", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
