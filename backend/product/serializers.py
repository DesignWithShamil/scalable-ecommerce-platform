from .models import AttributeType, AttributeValue, Category, Product, ProductMedia, ProductSpecification, ProductVariant, ProductVariant,  SubCategory,Type, Wishlist
from rest_framework import serializers



class TypeSerializer(serializers.ModelSerializer):

    class Meta:
        model = Type
        fields = "__all__"

    def validate_name(self, value):
        value = value.strip()

        qs = Type.objects.filter(name__iexact=value)

        if self.instance:
            qs = qs.exclude(id=self.instance.id)

        if qs.exists():
            raise serializers.ValidationError("Type with this name already exists.")

        return value


class CategorySerializer(serializers.ModelSerializer):
    type_name = serializers.CharField(source="type.name", read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Category
        fields = "__all__"

    def validate(self, data):
        name = data.get("name", self.instance.name if self.instance else None)
        type_obj = data.get("type", self.instance.type if self.instance else None)

        qs = Category.objects.filter(name__iexact=name, type=type_obj)

        if self.instance:
            qs = qs.exclude(id=self.instance.id)

        if qs.exists():
            raise serializers.ValidationError({
                "error": f"{name} category already exists in this type."
            })

        return data


class SubCategorySerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    type_name = serializers.CharField(source="category.type.name", read_only=True)
    type_id = serializers.IntegerField(source="category.type.id", read_only=True)

    class Meta:
        model = SubCategory
        fields = "__all__"

    def validate(self, data):
        name = data.get("name")
        category = data.get("category")

        qs = SubCategory.objects.filter(name__iexact=name, category=category)

        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError({
                "error": f"{name} SubCategory already exists in this category."
            })

        return data

class AttributeValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttributeValue
        fields = ["id", "name", "attribute_type"]

    def validate(self, data):
        # Get values from data or existing instance (for update)
        name = data.get("name", getattr(self.instance, "name", None))
        attribute_type = data.get("attribute_type", getattr(self.instance, "attribute_type", None))

        if AttributeValue.objects.filter(name__iexact=name, attribute_type=attribute_type).exclude(id=getattr(self.instance, "id", None)).exists():
            raise serializers.ValidationError({
                "error": f"Attribute Value '{name}' already exists for this AttributeType."
            })
        return data


class AttributeTypeSerializer(serializers.ModelSerializer):
    values = AttributeValueSerializer(many=True, read_only=True)

    class Meta:
        model = AttributeType
        fields = ["id", "name", "values"]

    def validate_name(self, value):
        value = value.strip()
        qs = AttributeType.objects.filter(name__iexact=value)
        if self.instance:
            qs = qs.exclude(id=self.instance.id)
        if qs.exists():
            raise serializers.ValidationError("AttributeType with this name already exists.")
        return value
    



class ProductVariantSerializer(serializers.ModelSerializer):
    attributes = serializers.PrimaryKeyRelatedField(
        queryset=AttributeValue.objects.all(),
        many=True,
        write_only=True
    )

    attributes_details = AttributeValueSerializer(
        source="attributes",
        many=True,
        read_only=True
    )

    class Meta:
        model = ProductVariant
        fields = [
            "id",
            "product",
            "sku",
            "price",
            "mrp",
            "stock",
            "is_active",
            "attributes",
            "attributes_details",
        ]

class ProductMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductMedia
        fields = ["id", "product", "file", "media_type"]

class ProductSpecificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSpecification
        fields = ["id","product", "key", "value"]

class ProductSerializer(serializers.ModelSerializer):
    subcategory_name = serializers.CharField(source="subcategory.name", read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    media = ProductMediaSerializer(many=True, read_only=True)
    specifications = ProductSpecificationSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "sku",
            "subcategory",
            "subcategory_name",
            "description",
            "is_active",
            "variants",
            "specifications",
            "media",
        ]
        read_only_fields = ["sku"]
    def validate(self, data):
        name = data.get("name", "").strip().title()
        subcategory = data.get("subcategory")

        qs = Product.objects.filter(
            name__iexact=name,
            subcategory=subcategory
        )

        if self.instance:
            qs = qs.exclude(id=self.instance.id)

        if qs.exists():
            raise serializers.ValidationError(
                "This product already exists in this subcategory."
            )

        data["name"] = name
        return data
    
class WishlistSerializer(serializers.ModelSerializer):

    class Meta:
        model = Wishlist
        fields = ["id", "user", "product", "created_at"]
        read_only_fields = ["user", "created_at"]
