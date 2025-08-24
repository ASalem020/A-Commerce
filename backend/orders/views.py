from rest_framework import viewsets, mixins, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models.functions import Lower
from .models import Order, OrderItem, Promotion
from .serializers import OrderSerializer, OrderItemSerializer, PromotionSerializer


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.prefetch_related('items').all()
    serializer_class = OrderSerializer


class OrderItemViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = OrderItem.objects.select_related('order').all()
    serializer_class = OrderItemSerializer


class PromotionViewSet(viewsets.ModelViewSet):
    queryset = Promotion.objects.all()
    serializer_class = PromotionSerializer

    @action(detail=False, methods=["post"], url_path="validate")
    def validate_code(self, request):
        code = str(request.data.get("code") or "").strip()
        if not code:
            return Response({"valid": False, "message": "No code provided"}, status=status.HTTP_400_BAD_REQUEST)
        promo = Promotion.objects.filter(code__iexact=code).first()
        if not promo:
            return Response({"valid": False, "message": "Invalid code"}, status=status.HTTP_200_OK)
        if not promo.is_valid_now():
            return Response({"valid": False, "message": "Code is not active"}, status=status.HTTP_200_OK)
        data = PromotionSerializer(promo).data
        remaining = max(0, (promo.max_uses or 0) - (promo.used_count or 0))
        return Response({"valid": True, "percent": promo.percent, "code": promo.code, "remaining": remaining, "promotion": data})
