from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.views import APIView

from django.db.models import Q
import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter

from common.pagination import OrderPagination
from .permissions import AdminOnly
from product.models import ProductVariant
from .models import Address, CartItem, Cart, Order
from .serializers import (
    AddressSerializer,
    CancelOrderSerializer,
    CartItemSerializer,
    CheckoutSerializer,
    OrderSerializer
)


# ─────────────────────────────────────────────────────────────
# CART
# ─────────────────────────────────────────────────────────────

class CartItemViewSet(ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(cart__user=self.request.user)

    def create(self, request, *args, **kwargs):
        user = request.user
        variant_id = request.data.get("variant")

        # ✅ Safe quantity parsing
        try:
            quantity = int(request.data.get("quantity", 1))
        except (TypeError, ValueError):
            return Response(
                {"error": "Invalid quantity"},
                status=status.HTTP_400_BAD_REQUEST
            )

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

        cart, _ = Cart.objects.get_or_create(user=user)

        # ⚠️ (NO LOGIC CHANGE — keeping your original behavior)
        if CartItem.objects.filter(cart=cart, variant=variant).exists():
            return Response(
                {"detail": "This product is already in the cart."},
                status=status.HTTP_400_BAD_REQUEST
            )

        item = CartItem.objects.create(
            cart=cart,
            variant=variant,
            quantity=quantity
        )

        serializer = self.get_serializer(item)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    # 🔥 CLEAR CART
    @action(detail=False, methods=["delete"], url_path="clear")
    def clear_cart(self, request):
        deleted_count, _ = CartItem.objects.filter(
            cart__user=request.user
        ).delete()

        return Response(
            {
                "message": "Cart cleared successfully",
                "deleted_items": deleted_count
            },
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────────────────────────
# ADDRESS
# ─────────────────────────────────────────────────────────────

class AddressViewSet(ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["patch"], url_path="set-default")
    def set_default(self, request, pk=None):
        user = request.user
        address = self.get_object()

        Address.objects.filter(user=user, is_default=True).update(is_default=False)

        address.is_default = True
        address.save()

        return Response(
            {"message": "Default address set"},
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────────────────────────
# CHECKOUT
# ─────────────────────────────────────────────────────────────

class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():
            order = serializer.save()

            return Response(
                {
                    "message": "Order created successfully",
                    "order_id": order.id,
                    "total_amount": order.total_amount
                },
                status=status.HTTP_201_CREATED  # ✅ fixed
            )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─────────────────────────────────────────────────────────────
# CANCEL ORDER
# ─────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cancel_order(request):
    serializer = CancelOrderSerializer(
        data=request.data,
        context={"request": request}
    )

    if serializer.is_valid():
        serializer.save()  # ✅ FIXED (important)

        return Response(
            {"message": "Order cancelled successfully"},
            status=status.HTTP_200_OK
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─────────────────────────────────────────────────────────────
# FILTER
# ─────────────────────────────────────────────────────────────

class OrderFilter(django_filters.FilterSet):
    status = django_filters.CharFilter(field_name="status")
    year = django_filters.NumberFilter(field_name="created_at", lookup_expr="year")
    month = django_filters.NumberFilter(field_name="created_at", lookup_expr="month")
    search = django_filters.CharFilter(method="filter_search")

    def filter_search(self, queryset, name, value):
        return queryset.filter(
            Q(id__icontains=value) |
            Q(user__username__icontains=value) |
            Q(user__email__icontains=value)
        )

    class Meta:
        model = Order
        fields = ["status", "year", "month", "search"]


# ─────────────────────────────────────────────────────────────
# ORDER
# ─────────────────────────────────────────────────────────────

class OrderViewSet(ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_class = OrderFilter
    pagination_class = OrderPagination
    ordering_fields = ["created_at"]

    def get_queryset(self):
        user = self.request.user
        queryset = Order.objects.all().order_by("-created_at")

        if user.is_superuser:
            # print(queryset)
            return queryset
           

        return queryset.filter(user=user)

    @action(
        detail=True,
        methods=["patch"],
        permission_classes=[AdminOnly],
        url_path="update-status"
    )
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")

        if not new_status:
            return Response({"error": "Status is required"}, status=400)

        if new_status not in ["pending", "confirmed", "shipped", "delivered", "cancelled"]:
            return Response({"error": "Invalid status"}, status=400)

        order.status = new_status
        order.save()

        return Response(
            {"message": "Order status updated"},
            status=status.HTTP_200_OK
        )