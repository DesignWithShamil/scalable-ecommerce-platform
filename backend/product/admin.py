from django.contrib import admin
from .models import *

admin.site.register(Type)
admin.site.register(Category)
admin.site.register(SubCategory)
admin.site.register(AttributeType)
admin.site.register(AttributeValue)
admin.site.register(Product)
admin.site.register(ProductVariant)
admin.site.register(ProductMedia)
admin.site.register(ProductSpecification)



# Register your models here.
