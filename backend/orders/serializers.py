from rest_framework import serializers
from .models import CartItem, Cart
from product.models import ProductVariant  
from rest_framework.exceptions import ValidationError

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="variant.product.name", read_only=True)
    product_sku = serializers.CharField(source="variant.product.sku", read_only=True)
    variant_sku = serializers.CharField(source="variant.sku", read_only=True)
    price = serializers.FloatField(source="variant.price", read_only=True)
    mrp = serializers.FloatField(source="variant.mrp", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ["id", "variant", "quantity", "product_name", "product_sku", "variant_sku", "price", "mrp", "image"]

    def get_image(self, obj):
        media = getattr(obj.variant.product, "media", None)
        if media:
            img = media.filter(media_type="image").first()
            if img:
                return img.file.url
        return None

    def create(self, validated_data):
        user = self.context["request"].user
        variant = validated_data["variant"]
        quantity = validated_data.get("quantity", 1)

        cart, _ = Cart.objects.get_or_create(user=user)

        # Check if item already exists
        if CartItem.objects.filter(cart=cart, variant=variant).exists():
            raise ValidationError({"detail": "This product variant is already in the cart."})

        item = CartItem.objects.create(
            cart=cart,
            variant=variant,
            quantity=quantity
        )
        return item