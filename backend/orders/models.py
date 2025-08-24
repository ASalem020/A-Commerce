from django.db import models
from django.conf import settings
from products.models import Product


class Promotion(models.Model):
    name = models.CharField(max_length=120)
    code = models.CharField(max_length=50, unique=True)
    percent = models.PositiveIntegerField(default=0)  # 0-100
    active = models.BooleanField(default=True)
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    max_uses = models.PositiveIntegerField(default=1)
    used_count = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f"{self.code} ({self.percent}%){' [inactive]' if not self.active else ''}"

    def is_valid_now(self):
        from django.utils import timezone
        if not self.active:
            return False
        now = timezone.now()
        if self.starts_at and now < self.starts_at:
            return False
        if self.ends_at and now > self.ends_at:
            return False
        if self.max_uses is not None and self.used_count >= self.max_uses:
            return False
        return True


class Order(models.Model):
    STATUS_SHIPPING = 'shipping'
    STATUS_DELIVERING = 'delivering'
    STATUS_DELIVERED = 'delivered'
    STATUS_CHOICES = (
        (STATUS_SHIPPING, 'Shipping'),
        (STATUS_DELIVERING, 'Delivering'),
        (STATUS_DELIVERED, 'Delivered'),
    )

    PAYMENT_CARD = 'card'
    PAYMENT_COD = 'cod'
    PAYMENT_CHOICES = (
        (PAYMENT_CARD, 'Card'),
        (PAYMENT_COD, 'Cash on Delivery'),
    )

    # Optional link to auth user
    user = models.ForeignKey(getattr(settings, 'AUTH_USER_MODEL', 'auth.User'), on_delete=models.SET_NULL, null=True, blank=True)

    # Guest checkout fields
    name = models.CharField(max_length=120)
    email = models.EmailField()
    address = models.CharField(max_length=250)
    city = models.CharField(max_length=120)
    country = models.CharField(max_length=120)
    zip = models.CharField(max_length=20)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_SHIPPING)
    payment_method = models.CharField(max_length=10, choices=PAYMENT_CHOICES, default=PAYMENT_CARD)
    promo_code = models.CharField(max_length=50, blank=True)

    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f"Order #{self.id} - {self.name} - {self.status}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items')
    product_title = models.CharField(max_length=200)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    qty = models.PositiveIntegerField(default=1)

    # Variant snapshot
    variant_key = models.CharField(max_length=255, blank=True)
    selected_options = models.JSONField(default=dict, blank=True)
    sku = models.CharField(max_length=120, blank=True)

    image_url = models.URLField(max_length=500, blank=True)

    class Meta:
        verbose_name = 'Order item'
        verbose_name_plural = 'Order items'

    def line_total(self):
        return (self.unit_price or 0) * (self.qty or 0)

    def __str__(self) -> str:
        return f"{self.product_title} x{self.qty}"
