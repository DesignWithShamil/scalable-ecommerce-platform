from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from product.models import ProductVariant
from .models import CartItem, Cart
from .serializers import CartItemSerializer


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