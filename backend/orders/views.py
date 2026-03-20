from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from product.models import ProductVariant
from .models import Address, CartItem, Cart
from .serializers import AddressSerializer, CartItemSerializer
from rest_framework.decorators import action

class CartItemViewSet(ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(cart__user=self.request.user)

    def create(self, request, *args, **kwargs):
        user = request.user
        variant_id = request.data.get("variant")
        quantity = int(request.data.get("quantity", 1))

        if not variant_id:
            return Response(
                {"error": "Variant is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            variant = ProductVariant.objects.get(id=variant_id)
        except ProductVariant.DoesNotExist:
            return Response(
                {"error": "Invalid variant"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Get or create cart for the user
        cart, _ = Cart.objects.get_or_create(user=user)

        # Check if variant is already in cart
        if CartItem.objects.filter(cart=cart, variant=variant).exists():
            return Response(
                {"detail": "This product is already in the cart."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # If not exists, create new cart item
        item = CartItem.objects.create(
            cart=cart,
            variant=variant,
            quantity=quantity
        )

        serializer = self.get_serializer(item)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
      
     # 🔥🔥 CLEAR ENTIRE CART (IMPORTANT)
    @action(detail=False, methods=["delete"], url_path="clear")
    def clear_cart(self, request):
        user = request.user

        deleted_count, _ = CartItem.objects.filter(
            cart__user=user
        ).delete()

        return Response(
            {
                "message": "Cart cleared successfully",
                "deleted_items": deleted_count
            },
            status=status.HTTP_200_OK
        )
    
class AddressViewSet(ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)