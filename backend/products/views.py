from rest_framework import viewsets, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.utils import timezone
from django.conf import settings
import os
from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["name", "slug"]


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category").prefetch_related("media", "option_groups__values", "variants").all()
    serializer_class = ProductSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["title", "slug", "description", "category__name"]


@api_view(["POST"])
@permission_classes([AllowAny])
def upload_view(request):
    """Accepts multipart/form-data with a 'file' field, saves to MEDIA_ROOT/uploads, returns {'url': '<served_url>'}.
    Intended for local dev convenience.
    """
    f = request.FILES.get("file")
    if not f:
        return Response({"detail": "No file provided (field 'file')"}, status=400)
    # Organize by date
    today = timezone.now().strftime("%Y/%m/%d")
    base_dir = os.path.join("uploads", today)
    os.makedirs(os.path.join(settings.MEDIA_ROOT, base_dir), exist_ok=True)
    filename = default_storage.get_available_name(os.path.join(base_dir, f.name))
    path = default_storage.save(filename, ContentFile(f.read()))
    # Build a web URL path (forward slashes) regardless of OS path separator
    url_path = f"{settings.MEDIA_URL.rstrip('/')}" + "/" + str(path).replace(os.sep, "/")
    url = request.build_absolute_uri(url_path)
    return Response({"url": url})
