from django.shortcuts import render
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated

from common.pagination import ProductPagination
from .permissions import AdminOnly, ReadOnlyForAllAdminEdit
from rest_framework.viewsets import ModelViewSet
from .serializers import *
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
import django_filters


# ─── Custom Filter Classes ──────────────────────────────────────────────────────

class ProductFilter(django_filters.FilterSet):
    id = django_filters.NumberFilter(field_name="id")
    subcategory = django_filters.NumberFilter(field_name="subcategory__id")
    category = django_filters.NumberFilter(field_name="subcategory__category__id")
    type = django_filters.NumberFilter(field_name="subcategory__category__type__id")
    is_active = django_filters.BooleanFilter(field_name="is_active")
    name = django_filters.CharFilter(field_name="name", lookup_expr="icontains")
    sku = django_filters.CharFilter(field_name="sku", lookup_expr="exact")

    # price filters
    min_price = django_filters.NumberFilter(field_name="variants__price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="variants__price", lookup_expr="lte")

    class Meta:
        model = Product
        fields = [
            "subcategory",
            "category",
            "type",
            "is_active",
            "name",
            "sku",
            "min_price",
            "max_price",
        ]


# ─── ViewSets ──────────────────────────────────────────────────────────────────

class TypeViewSet(ModelViewSet):
    queryset = Type.objects.all()
    serializer_class = TypeSerializer
    permission_classes = [ReadOnlyForAllAdminEdit]


class CategoryViewSet(ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [ReadOnlyForAllAdminEdit]

    def get_queryset(self):
        queryset = Category.objects.all()
        type_id = self.request.query_params.get("type")
        if type_id:
            queryset = queryset.filter(type_id=type_id)
        return queryset


class SubCategoryViewSet(ModelViewSet):
    queryset = SubCategory.objects.all()
    serializer_class = SubCategorySerializer
    permission_classes = [ReadOnlyForAllAdminEdit]

    def get_queryset(self):
        """
        Filter subcategories based on:
        - Type ID (category's type)
        - Category ID
        Example: /api/subcategories/?type=1&category=3
        """
        queryset = super().get_queryset()
        type_id = self.request.query_params.get("type")
        category_id = self.request.query_params.get("category")

        if type_id:
            queryset = queryset.filter(category__type_id=type_id)

        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset


class AttributeTypeViewSet(ModelViewSet):
    queryset = AttributeType.objects.all()
    serializer_class = AttributeTypeSerializer


class AttributeValueViewSet(ModelViewSet):
    queryset = AttributeValue.objects.all()
    serializer_class = AttributeValueSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["attribute_type"]

    def get_queryset(self):
        queryset = super().get_queryset()
        type_id = self.request.query_params.get("AttributeType")
        if type_id:
            queryset = queryset.filter(attribute_type_id=type_id)
        return queryset


# ─── Product ───────────────────────────────────────────────────────────────────

class ProductViewSet(ModelViewSet):
    queryset = Product.objects.select_related(
        "subcategory",
        "subcategory__category",
        "subcategory__category__type",
    ).prefetch_related("variants", "media").all()
    serializer_class = ProductSerializer
    pagination_class = ProductPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ["name", "description"]
    ordering_fields = ["name", "is_active", "id"]
    ordering = ["name"]

    def partial_update(self, request, *args, **kwargs):
        """
        PATCH /api/products/{id}/ — supports toggling is_active
        e.g. { "is_active": false }
        """
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)


# ─── Product Variant ───────────────────────────────────────────────────────────

class ProductVariantViewSet(ModelViewSet):
    queryset = ProductVariant.objects.all()
    serializer_class = ProductVariantSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["product", "is_active"]


# ─── Product Media ─────────────────────────────────────────────────────────────

class ProductMediaViewSet(ModelViewSet):
    queryset = ProductMedia.objects.all()
    serializer_class = ProductMediaSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["product", "media_type"]



class ProductSpecificationViewSet(ModelViewSet):
    queryset = ProductSpecification.objects.all()
    serializer_class = ProductSpecificationSerializer


class WishlistViewSet(ModelViewSet):
    queryset = Wishlist.objects.all()   # ✅ ADD THIS
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)