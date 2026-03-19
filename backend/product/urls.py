from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import *
from .views import TypeViewSet,CategoryViewSet


router = DefaultRouter()
router.register(r'types', TypeViewSet, basename='types')
router.register(r'categories', CategoryViewSet, basename='categories')
router.register(r'subcategories', SubCategoryViewSet, basename='subcategory')
router.register(r'attribute-values', AttributeValueViewSet, basename='attribute-values')
router.register(r'attribute-types', AttributeTypeViewSet, basename='attribute-types')
router.register(r'products', ProductViewSet, basename='products')
router.register(r'product-variants', ProductVariantViewSet, basename='product-variants')
router.register(r'product-media', ProductMediaViewSet, basename='product-media')
router.register(r'product-specifications', ProductSpecificationViewSet,basename='product-specifications')
router.register("wishlist", WishlistViewSet, basename="wishlist")
urlpatterns = [

    # 👇 VERY IMPORTANT
    path('', include(router.urls)),  
]