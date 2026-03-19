from django.db import models

# Create your models here.
class Type(models.Model):
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name


class Category(models.Model):
    type = models.ForeignKey(
        Type,
        on_delete=models.CASCADE,
        related_name="categories"
    )
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to="category_images/", null=True, blank=True)

    class Meta:
        unique_together = ["type", "name"]  # prevent duplicate category inside same type

    def __str__(self):
        return f"{self.type.name} - {self.name}"


class SubCategory(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="subcategories"
    )
    name = models.CharField(max_length=100)
    image = models.ImageField(upload_to='subcategory_images/', null=True, blank=True)

    class Meta:
        unique_together = ["category", "name"]  # prevent duplicate subcategory

    def __str__(self):
        return f"{self.category.type.name} - {self.category.name} - {self.name}"





class AttributeType(models.Model):
    name = models.CharField(max_length=50)

    def __str__(self):
        return self.name



class AttributeValue(models.Model):
    attribute_type = models.ForeignKey(
        AttributeType,
        on_delete=models.CASCADE,
        related_name="values"
    )

    name = models.CharField(max_length=10)

    class Meta:
        ordering = ["attribute_type__name", "name"]

    def __str__(self):
        return f"{self.attribute_type.name} - {self.name}"


class Product(models.Model):
    name = models.CharField(max_length=200)

    subcategory = models.ForeignKey(
        "SubCategory",
        on_delete=models.CASCADE,
        related_name="products"
    )

    sku = models.CharField(max_length=50, unique=True, null=True, blank=True)

    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def generate_sku(self):
        type_code = self.subcategory.category.type.name[:3].upper()
        category_code = self.subcategory.category.name[:3].upper()
        subcategory_code = self.subcategory.name[:3].upper()

        product_id = str(self.id).zfill(5)

        return f"{type_code}-{category_code}-{subcategory_code}-{product_id}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)

        if not self.sku:
            self.sku = self.generate_sku()
            super().save(update_fields=["sku"])

    def __str__(self):
        return f"{self.name} ({self.sku})"
    

class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="variants"
    )

    attributes = models.ManyToManyField(
        AttributeValue,
        related_name="variants"
    )

    price = models.DecimalField(max_digits=10, decimal_places=2)

    mrp = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    stock = models.IntegerField(default=0)

    sku = models.CharField(max_length=200, unique=True, blank=True)

    is_active = models.BooleanField(default=True)

    def generate_sku(self):
        values = []

        for attr in self.attributes.all():
            values.append(attr.value.upper().replace(" ", "-"))

        return "-".join(values)

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)

        if not self.sku:
            self.sku = self.generate_sku()
            super().save(update_fields=["sku"])

    def __str__(self):
        return f"{self.product.name} - {self.sku}"
    

    
class ProductMedia(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="media"
    )
    file = models.FileField(upload_to="product_media/")
    MEDIA_TYPE = (
        ("image", "Image"),
        ("video", "Video")
    )
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPE)

    def __str__(self):
        return f"{self.product.name} - {self.media_type}"




class ProductSpecification(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="specifications"
    )

    key = models.CharField(max_length=100)
    value = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.product.name} - {self.key}: {self.value}"



class Wishlist(models.Model):
    user = models.ForeignKey(
        "auth.User",
        on_delete=models.CASCADE
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE
    )

    created_at = models.DateTimeField(auto_now_add=True)