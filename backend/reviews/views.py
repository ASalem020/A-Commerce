from rest_framework import viewsets
from .models import Review, ReviewImage
from .serializers import ReviewSerializer, ReviewImageSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related('product', 'user').prefetch_related('images').all()
    serializer_class = ReviewSerializer


class ReviewImageViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ReviewImage.objects.select_related('review').all()
    serializer_class = ReviewImageSerializer
