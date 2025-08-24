from django.db import models
from django.conf import settings
from products.models import Product


class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(getattr(settings, 'AUTH_USER_MODEL', 'auth.User'), on_delete=models.SET_NULL, null=True, blank=True, related_name='product_reviews')
    rating = models.DecimalField(max_digits=2, decimal_places=1, help_text='Allowed: 1.0 .. 5.0 (e.g., 4.5)')
    title = models.CharField(max_length=160, blank=True)
    body = models.TextField(blank=True)
    helpful_count = models.PositiveIntegerField(default=0)
    reported = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f"Review {self.rating}★ on {self.product.title}"


class ReviewImage(models.Model):
    review = models.ForeignKey(Review, on_delete=models.CASCADE, related_name='images')
    url = models.URLField(max_length=500)
    alt = models.CharField(max_length=200, blank=True)

    def __str__(self) -> str:
        return self.url
