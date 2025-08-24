from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import OrderViewSet, OrderItemViewSet, PromotionViewSet

router = DefaultRouter()
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'order-items', OrderItemViewSet, basename='orderitem')
router.register(r'promotions', PromotionViewSet, basename='promotion')

urlpatterns = [
    path('', include(router.urls)),
]
