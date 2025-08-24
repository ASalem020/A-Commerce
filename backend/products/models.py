from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    compare_at_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name="products")
    # Base stock for products without variants. When variants exist, this will reflect
    # the sum of variant stocks for convenience in queries and admin views.
    stock = models.PositiveIntegerField(default=0)
    is_new = models.BooleanField(default=False)
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)
            # Guarantee uniqueness by suffixing -2, -3, ... when needed
            slug = base or 'product'
            i = 2
            # Avoid extra query when updating same instance
            from django.db.models import Q
            while Product.objects.filter(Q(slug=slug)).exclude(pk=self.pk).exists():
                slug = f"{base}-{i}"
                i += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title

    def recalculate_stock_from_variants(self, commit: bool = True) -> int:
        """
        Recalculate and optionally persist this Product's stock as the sum of all
        related VariantCombination.stock values. Returns the computed total.
        """
        try:
            total = sum(int(v.stock or 0) for v in self.variants.all())
        except Exception:
            total = 0
        if commit:
            # Only update the single field to avoid touching timestamps unless needed
            if self.stock != total:
                self.stock = total
                self.save(update_fields=["stock"])
        return total


class ProductMedia(models.Model):
    IMAGE = "image"
    VIDEO = "video"
    TYPE_CHOICES = ((IMAGE, "Image"), (VIDEO, "Video"))

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="media")
    kind = models.CharField(max_length=10, choices=TYPE_CHOICES, default=IMAGE)
    # For simplicity use URL fields; can be changed to ImageField/FileField later
    url = models.URLField(max_length=500)
    alt = models.CharField(max_length=200, blank=True)
    sort = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort", "id"]

    def __str__(self) -> str:
        return f"{self.product_id}:{self.kind}:{self.url}"


class VariantOptionGroup(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="option_groups")
    name = models.CharField(max_length=80)

    class Meta:
        unique_together = ("product", "name")
        verbose_name = "Variant option group"
        verbose_name_plural = "Variant option groups"

    def __str__(self) -> str:
        return f"{self.product.title} - {self.name}"


class VariantOptionValue(models.Model):
    group = models.ForeignKey(VariantOptionGroup, on_delete=models.CASCADE, related_name="values")
    label = models.CharField(max_length=80)
    price_delta = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta:
        unique_together = ("group", "label")
        verbose_name = "Variant option value"
        verbose_name_plural = "Variant option values"

    def __str__(self) -> str:
        return f"{self.group.name}: {self.label}"


class VariantCombination(models.Model):
    """
    Represents a concrete combination of variant options for a product, matching the
    frontend's variantKey pattern e.g. "Size:S|Color:Red".
    Stores SKU, stock, and an optional price delta for this combination.
    """

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    key = models.CharField(max_length=255, help_text='Format: Name:Value|Name:Value (sorted by name)')
    sku = models.CharField(max_length=120, blank=True)
    stock = models.PositiveIntegerField(default=0)
    price_delta = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta:
        unique_together = ("product", "key")
        ordering = ["product_id", "key"]

    def __str__(self) -> str:
        return f"{self.product.title} [{self.key}]"
