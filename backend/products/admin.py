from django.contrib import admin
from .models import (
    Category, Product, ProductMedia,
    VariantOptionGroup, VariantOptionValue, VariantCombination
)


class ProductMediaInline(admin.TabularInline):
    model = ProductMedia
    extra = 1


class VariantOptionValueInline(admin.TabularInline):
    model = VariantOptionValue
    extra = 1


@admin.register(VariantOptionGroup)
class VariantOptionGroupAdmin(admin.ModelAdmin):
    list_display = ("product", "name")
    inlines = [VariantOptionValueInline]


@admin.register(VariantCombination)
class VariantCombinationAdmin(admin.ModelAdmin):
    list_display = ("product", "key", "sku", "stock", "price_delta")
    list_filter = ("product",)
    search_fields = ("key", "sku")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "price", "active", "is_new")
    list_filter = ("active", "is_new", "category")
    search_fields = ("title", "slug")
    inlines = [ProductMediaInline]


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    search_fields = ("name", "slug")


@admin.register(ProductMedia)
class ProductMediaAdmin(admin.ModelAdmin):
    list_display = ("product", "kind", "url", "sort")
    list_filter = ("kind",)
