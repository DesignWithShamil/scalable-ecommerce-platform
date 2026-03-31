from django.db import models,transaction
from product.models import ProductVariant
from django.contrib.auth.models import User
class Cart(models.Model):
    user = models.ForeignKey(
        "auth.User",
        on_delete=models.CASCADE,
        related_name="cart"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart - {self.user.username}"

class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        related_name="items",
        on_delete=models.CASCADE
    )

    variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.CASCADE,
        related_name="cart_items"
    )

    quantity = models.PositiveIntegerField(default=1)

    added_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.variant.sku} x {self.quantity}"

    def get_total_price(self):
        return self.quantity * self.variant.price

    class Meta:
        unique_together = ["cart", "variant"]


# users/models.py
class Address(models.Model):
    user = models.ForeignKey("auth.User", on_delete=models.CASCADE, related_name="addresses")
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=15)
    address_line = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    is_default = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name}, {self.city} - {self.pincode}"

    
class Order(models.Model):

    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("shipped", "Shipped"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="orders"
    )

    address = models.TextField()
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user.username}"

    # 🔥 ADD THIS METHOD
    def cancel(self):
        # ❌ already cancelled
        if self.status == "cancelled":
            return

        # ❌ block cancel after shipped/delivered
        if self.status in ["shipped", "delivered"]:
            raise ValueError("Cannot cancel this order")

        with transaction.atomic():
            # ✅ restore stock
            for item in self.items.all():
                variant = item.product_variant
                variant.stock += item.quantity
                variant.save()

            # ✅ update status
            self.status = "cancelled"
            self.save()




class OrderItem(models.Model):
    order = models.ForeignKey(
        'Order',
        on_delete=models.CASCADE,
        related_name='items'
    )
    product_variant = models.ForeignKey(
        ProductVariant,
        on_delete=models.PROTECT,
        related_name='order_items'
    )
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)  # snapshot price

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        # You can choose whichever representation you prefer
        return f"{self.product_variant.product.name} ({self.product_variant.sku}) x {self.quantity}"

    def get_total(self):
        return self.quantity * self.price