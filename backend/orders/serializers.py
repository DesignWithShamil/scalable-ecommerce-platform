from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from django.db import transaction
from accounts.serializers import UserProfileSerializer
from .models import Address, CartItem, Cart, Order, OrderItem
from product.models import ProductVariant  
from decimal import Decimal
import json

# ─────────────────────────────────────────────────────────────
# CART ITEM
# ─────────────────────────────────────────────────────────────

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="variant.product.name", read_only=True)
    product_sku = serializers.CharField(source="variant.product.sku", read_only=True)
    variant_sku = serializers.CharField(source="variant.sku", read_only=True)
    price = serializers.FloatField(source="variant.price", read_only=True)
    mrp = serializers.FloatField(source="variant.mrp", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id", "variant", "quantity",
            "product_name", "product_sku",
            "variant_sku", "price", "mrp", "image"
        ]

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

        # ✅ Better UX: update quantity instead of error
        item, created = CartItem.objects.get_or_create(
            cart=cart,
            variant=variant,
            defaults={"quantity": quantity}
        )

        if not created:
            item.quantity += quantity
            item.save()

        return item


# ─────────────────────────────────────────────────────────────
# ADDRESS
# ─────────────────────────────────────────────────────────────

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = "__all__"
        read_only_fields = ["user"]

    def create(self, validated_data):
        user = self.context["request"].user

        if validated_data.get("is_default", False):
            Address.objects.filter(user=user, is_default=True).update(is_default=False)

        if not Address.objects.filter(user=user).exists():
            validated_data["is_default"] = True

        return Address.objects.create(user=user, **validated_data)

    def update(self, instance, validated_data):
        user = self.context["request"].user

        if validated_data.get("is_default", False):
            Address.objects.filter(user=user, is_default=True)\
                .exclude(id=instance.id)\
                .update(is_default=False)

        return super().update(instance, validated_data)


# ─────────────────────────────────────────────────────────────
# ORDER ITEM
# ─────────────────────────────────────────────────────────────

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product_variant.product.name", read_only=True)
    product_sku = serializers.CharField(source="product_variant.product.sku", read_only=True)
    variant_sku = serializers.CharField(source="product_variant.sku", read_only=True)
    price = serializers.FloatField(source="product_variant.price", read_only=True)
    mrp = serializers.FloatField(source="product_variant.mrp", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product_variant",
            "product_name",
            "product_sku",
            "variant_sku",
            "quantity",
            "price",
            "mrp",
            "image"
        ]

    def get_image(self, obj):
        media = getattr(obj.product_variant.product, "media", None)
        if media:
            img = media.filter(media_type="image").first()
            if img:
                return img.file.url
        return None


# ─────────────────────────────────────────────────────────────
# ORDER
# ─────────────────────────────────────────────────────────────

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_detail = UserProfileSerializer(source="user", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "status",
            "user",
            "user_detail",
            "total_amount",
            "address",
            "created_at",
            "items"
        ]


# ─────────────────────────────────────────────────────────────
# CHECKOUT
# ─────────────────────────────────────────────────────────────


class CheckoutSerializer(serializers.Serializer):
    address = serializers.DictField()
    variant_id = serializers.IntegerField(required=False)
    quantity = serializers.IntegerField(required=False, default=1)
 
    def validate(self, data):
        user = self.context["request"].user
 
        # Support both variant_id (snake_case from frontend fix) & variantId (legacy camelCase)
        variant_id = data.get("variant_id") or self.initial_data.get("variantId")
        quantity = data.get("quantity", 1)
 
        # Quantity validation
        if quantity <= 0:
            raise ValidationError("Quantity must be at least 1")
 
        # ── DIRECT BUY FLOW ──
        if variant_id is not None:
            try:
                variant = ProductVariant.objects.get(id=int(variant_id))
            except (ProductVariant.DoesNotExist, ValueError, TypeError):
                raise ValidationError("Invalid variant")
 
            # Soft stock check
            if variant.stock < quantity:
                raise ValidationError(f"Only {variant.stock} items available")
 
            data["direct_variant"] = variant
            data["direct_quantity"] = quantity
            data["total_amount"] = Decimal(str(variant.price)) * quantity
 
            return data
 
        # ── CART FLOW ──
        cart_items = CartItem.objects.select_related(
            "variant", "variant__product"
        ).filter(cart__user=user)
 
        if not cart_items.exists():
            raise ValidationError("Cart is empty")
 
        total_amount = Decimal("0.00")
        out_of_stock_items = []
 
        for item in cart_items:
            variant = item.variant
 
            if variant.stock < item.quantity:
                out_of_stock_items.append(
                    f"{variant} (Available: {variant.stock}, Requested: {item.quantity})"
                )
 
            total_amount += Decimal(str(variant.price)) * item.quantity
 
        if out_of_stock_items:
            raise ValidationError({"stock_errors": out_of_stock_items})
 
        data["cart_items"] = cart_items
        data["total_amount"] = total_amount
 
        return data
 
    def create(self, validated_data):
        user = self.context["request"].user
        address_data = validated_data["address"]
        address_str = json.dumps(address_data)
        with transaction.atomic():
 
            # Prevent duplicate pending orders
            # if Order.objects.filter(user=user, status="pending", is_paid=False).exists():
            if Order.objects.filter(user=user, status="pending").exists():
                raise ValidationError("Complete previous payment first")
 
            # ── DIRECT BUY ──
            if "direct_variant" in validated_data:
                variant = ProductVariant.objects.select_for_update().get(
                    id=validated_data["direct_variant"].id
                )
                quantity = validated_data["direct_quantity"]
 
                # Final stock check after acquiring lock
                if variant.stock < quantity:
                    raise ValidationError("Stock changed, please try again")
 
                # order = Order.objects.create(
                #     user=user,
                #     address=address_data,
                #     total_amount=validated_data["total_amount"],
                #     status="pending",
                #     is_paid=False,
                # )
                order = Order.objects.create(
                    user=user,
                    address=address_str,
                    total_amount=validated_data["total_amount"],
                    status="pending",
                    
                )
 
                OrderItem.objects.create(
                    order=order,
                    product_variant=variant,
                    quantity=quantity,
                    price=variant.price,
                )
 
                variant.stock -= quantity
                variant.save()
 
                return order
 
            # ── CART FLOW ──
            cart_items = validated_data["cart_items"]
 
            order = Order.objects.create(
                user=user,
                address=address_str,
                total_amount=validated_data["total_amount"],
                status="pending",
                is_paid=False,
            )
 
            for item in cart_items:
                variant = ProductVariant.objects.select_for_update().get(
                    id=item.variant.id
                )
 
                # Final stock check after acquiring lock
                if variant.stock < item.quantity:
                    order.delete()  # Roll back the created order
                    raise ValidationError(
                        f"{variant} stock changed, please try again"
                    )
 
                OrderItem.objects.create(
                    order=order,
                    product_variant=variant,
                    quantity=item.quantity,
                    price=variant.price,
                )
 
                variant.stock -= item.quantity
                variant.save()
 
            cart_items.delete()
 
            return order
 

# ─────────────────────────────────────────────────────────────
# CANCEL ORDER
# ─────────────────────────────────────────────────────────────

class CancelOrderSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()

    def validate(self, data):
        user = self.context["request"].user
        order_id = data["order_id"]

        try:
            order = Order.objects.get(id=order_id, user=user)
        except Order.DoesNotExist:
            raise ValidationError("Order not found")

        if order.status == "cancelled":
            raise ValidationError("Order already cancelled")

        if order.status in ["shipped", "delivered"]:
            raise ValidationError("Cannot cancel this order")

        data["order"] = order
        return data

    def save(self):
        order = self.validated_data["order"]

        with transaction.atomic():
            # 🔁 restore stock
            for item in order.items.all():
                variant = ProductVariant.objects.select_for_update().get(id=item.product_variant.id)
                variant.stock += item.quantity
                variant.save()

            order.status = "cancelled"
            order.save()

        return order