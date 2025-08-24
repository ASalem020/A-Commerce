from django.contrib import admin
from .models import Order, OrderItem, Promotion


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("line_total",)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "email", "status", "payment_method", "total", "created_at")
    list_filter = ("status", "payment_method", "created_at")
    search_fields = ("id", "name", "email")
    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("order", "product_title", "sku", "qty", "unit_price")
    list_filter = ("order",)


@admin.register(Promotion)
class PromotionAdmin(admin.ModelAdmin):
    list_display = ("code", "percent", "active", "starts_at", "ends_at", "max_uses", "used_count")
    list_filter = ("active",)
    search_fields = ("code",)
    ordering = ("-created_at",)
