from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AddressViewSet, CartItemViewSet, CheckoutView, OrderViewSet, cancel_order

router = DefaultRouter()
router.register(r'cart-items', CartItemViewSet, basename='cart-item')
router.register(r'addresses', AddressViewSet, basename='address')
router.register(r'orders', OrderViewSet, basename='orders')

urlpatterns = [
    path('', include(router.urls)),
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path('cancel-order/', cancel_order),
]