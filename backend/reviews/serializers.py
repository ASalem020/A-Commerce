from rest_framework import serializers
from .models import Review, ReviewImage


class ReviewImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReviewImage
        fields = ["id", "url", "alt"]


class ReviewSerializer(serializers.ModelSerializer):
    images = ReviewImageSerializer(many=True, read_only=True)

    class Meta:
        model = Review
        fields = [
            "id", "product", "user", "rating", "title", "body",
            "helpful_count", "reported", "created_at", "updated_at", "images"
        ]
        read_only_fields = ["user", "created_at", "updated_at"]
