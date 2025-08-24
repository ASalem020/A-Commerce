from rest_framework import serializers
from .models import (
    Category, Product, ProductMedia,
    VariantOptionGroup, VariantOptionValue, VariantCombination
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description"]


class ProductMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductMedia
        fields = ["id", "kind", "url", "alt", "sort"]


class VariantOptionValueSerializer(serializers.ModelSerializer):
    class Meta:
        model = VariantOptionValue
        fields = ["id", "label", "price_delta"]


class VariantOptionGroupSerializer(serializers.ModelSerializer):
    values = VariantOptionValueSerializer(many=True, read_only=True)

    class Meta:
        model = VariantOptionGroup
        fields = ["id", "name", "values"]


class VariantCombinationSerializer(serializers.ModelSerializer):
    class Meta:
        model = VariantCombination
        fields = ["id", "key", "sku", "stock", "price_delta"]


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True, allow_null=True, required=False
    )
    media = ProductMediaSerializer(many=True, read_only=True)
    # Expose a simplified assets list for frontend compatibility
    # Read: derive from media
    assets = serializers.SerializerMethodField(read_only=True)
    # Write: allow providing a list of { url, alt?, sort?, kind? }
    assets_update = serializers.ListField(child=serializers.DictField(), write_only=True, required=False)
    option_groups = VariantOptionGroupSerializer(many=True, read_only=True)
    # Read existing variant combinations
    variants = VariantCombinationSerializer(many=True, read_only=True)
    # Read-only inventory map keyed by variant key -> stock
    variant_inventory = serializers.SerializerMethodField(read_only=True)
    # Write helpers to upsert combinations and stocks
    variants_update = VariantCombinationSerializer(many=True, write_only=True, required=False)
    variant_inventory_update = serializers.DictField(child=serializers.IntegerField(min_value=0), write_only=True, required=False)
    # Option groups for variants (write-only)
    option_groups_update = serializers.ListField(child=serializers.DictField(), write_only=True, required=False)
    # Base stock (used when no variants). When variants exist, read reflects computed total.
    stock = serializers.IntegerField(required=False, min_value=0)

    class Meta:
        model = Product
        fields = [
            "id", "title", "slug", "description", "price", "compare_at_price",
            "category", "category_id", "is_new", "active", "created_at", "updated_at",
            "media", "assets", "option_groups", "variants", "variant_inventory",
            "stock",
            # write-only helpers
            "variants_update", "variant_inventory_update", "option_groups_update", "assets_update",
        ]

    def get_variant_inventory(self, obj):
        # Return { key: stock }
        try:
            return { vc.key: vc.stock for vc in obj.variants.all() }
        except Exception:
            return {}

    def _upsert_variants(self, product, combos):
        """combos: list of dicts with keys: key, sku?, stock?, price_delta?"""
        from .models import VariantCombination
        if not combos or not isinstance(combos, list):
            return
            
        try:
            # index existing by key
            existing = { vc.key: vc for vc in product.variants.all() }
        except Exception as e:
            print(f"Warning: Could not access existing variants: {e}")
            existing = {}
            
        for data in combos:
            if not isinstance(data, dict):
                continue
                
            key = str(data.get("key", "")).strip()
            if not key:
                continue
                
            try:
                sku = data.get("sku", "")
                stock = data.get("stock", None)
                price_delta = data.get("price_delta", None)
                
                if key in existing:
                    vc = existing[key]
                    if sku is not None:
                        vc.sku = sku
                    if stock is not None:
                        try:
                            vc.stock = max(0, int(stock))
                        except (ValueError, TypeError):
                            pass
                    if price_delta is not None:
                        vc.price_delta = price_delta
                    vc.save()
                else:
                    # create new combination when not exists
                    try:
                        VariantCombination.objects.create(
                            product=product,
                            key=key,
                            sku=sku or "",
                            stock=max(0, int(stock or 0)),
                            price_delta=price_delta or 0
                        )
                    except Exception as e:
                        print(f"Warning: Could not create variant combination {key}: {e}")
                        continue
            except Exception as e:
                print(f"Warning: Could not process variant data {data}: {e}")
                continue
        
        # Create option groups and values from the variant keys
        if combos:
            try:
                self._create_option_groups_from_variants(product, combos)
            except Exception as e:
                print(f"Warning: Could not create option groups: {e}")
    
    def _create_option_groups_from_variants(self, product, combos):
        """Create VariantOptionGroup and VariantOptionValue from variant combinations"""
        if not combos:
            return
            
        from .models import VariantOptionGroup, VariantOptionValue
        
        try:
            # Clear existing option groups for this product more carefully
            existing_groups = product.option_groups.all()
            for group in existing_groups:
                # Delete values first, then the group
                group.values.all().delete()
                group.delete()
        except Exception as e:
            # If deletion fails, just log it and continue
            print(f"Warning: Could not delete existing option groups: {e}")
        
        # Parse variant keys to extract option groups and values
        option_groups = {}
        for combo in combos:
            key = combo.get("key", "")
            if not key or not isinstance(key, str):
                continue
                
            # Parse key format: "Size: S | Color: Red"
            try:
                parts = [part.strip() for part in key.split("|")]
                for part in parts:
                    if ":" in part:
                        option_name, option_value = part.split(":", 1)
                        option_name = option_name.strip()
                        option_value = option_value.strip()
                        
                        if option_name and option_value:
                            if option_name not in option_groups:
                                option_groups[option_name] = set()
                            option_groups[option_name].add(option_value)
            except Exception as e:
                print(f"Warning: Could not parse variant key '{key}': {e}")
                continue
        
        # Create the option groups and values
        for option_name, option_values in option_groups.items():
            if not option_name or not option_values:
                continue
                
            try:
                group = VariantOptionGroup.objects.create(
                    product=product,
                    name=option_name
                )
                
                for option_value in option_values:
                    if option_value:
                        VariantOptionValue.objects.create(
                            group=group,
                            label=option_value,
                            price_delta=0
                        )
            except Exception as e:
                print(f"Warning: Could not create option group {option_name}: {e}")
                continue
    
    def _create_option_groups_from_data(self, product, option_groups_data):
        """Create VariantOptionGroup and VariantOptionValue from structured data"""
        if not option_groups_data:
            return
            
        from .models import VariantOptionGroup, VariantOptionValue
        
        try:
            # Clear existing option groups for this product more carefully
            existing_groups = product.option_groups.all()
            for group in existing_groups:
                try:
                    # Delete values first, then the group
                    group.values.all().delete()
                    group.delete()
                except Exception as e:
                    print(f"Warning: Could not delete option group {group.name}: {e}")
        except Exception as e:
            # If deletion fails, just log it and continue
            print(f"Warning: Could not access existing option groups: {e}")
        
        # Create option groups from the provided data
        for group_data in option_groups_data:
            if not isinstance(group_data, dict) or 'name' not in group_data:
                continue
                
            group_name = group_data.get('name', '').strip()
            if not group_name:
                continue
                
            try:
                group = VariantOptionGroup.objects.create(
                    product=product,
                    name=group_name
                )
                
                # Create option values
                values = group_data.get('values', [])
                if isinstance(values, list):
                    for value_data in values:
                        if isinstance(value_data, dict) and 'label' in value_data:
                            label = value_data.get('label', '').strip()
                            if label:
                                try:
                                    VariantOptionValue.objects.create(
                                        group=group,
                                        label=label,
                                        price_delta=0
                                    )
                                except Exception as e:
                                    print(f"Warning: Could not create option value {label}: {e}")
                                    continue
            except Exception as e:
                print(f"Warning: Could not create option group {group_name}: {e}")
                continue

    def get_assets(self, obj):
        try:
            items = obj.media.all()
            return [
                {
                    "url": m.url,
                    "alt": m.alt or "",
                    "sort": m.sort,
                    "kind": m.kind,
                }
                for m in items
            ]
        except Exception:
            return []

    def _apply_assets(self, product, assets):
        if not isinstance(assets, list):
            return
            
        from .models import ProductMedia
        
        try:
            # Simple strategy: replace all existing with provided list
            product.media.all().delete()
        except Exception as e:
            print(f"Warning: Could not delete existing media: {e}")
            
        order = 0
        for item in assets:
            if not isinstance(item, dict):
                continue
                
            url = item.get("url")
            if not url:
                continue
                
            try:
                alt = str(item.get("alt") or "")
                kind = str(item.get("kind") or ProductMedia.IMAGE)
                sort = item.get("sort")
                
                try:
                    sort = int(sort) if sort is not None else order
                except (ValueError, TypeError):
                    sort = order
                    
                ProductMedia.objects.create(
                    product=product, 
                    url=str(url), 
                    alt=alt, 
                    kind=kind, 
                    sort=sort
                )
                order += 1
            except Exception as e:
                print(f"Warning: Could not create media item {url}: {e}")
                continue

    def _apply_variant_inventory(self, product, inv_map):
        if not inv_map or not isinstance(inv_map, dict):
            return
            
        try:
            existing = { vc.key: vc for vc in product.variants.all() }
        except Exception as e:
            print(f"Warning: Could not access existing variants: {e}")
            existing = {}
            
        for key, stock in inv_map.items():
            if not key:
                continue
                
            try:
                vc = existing.get(str(key))
                if not vc:
                    # create placeholder with just stock
                    from .models import VariantCombination
                    try:
                        vc = VariantCombination.objects.create(
                            product=product, 
                            key=str(key), 
                            sku="", 
                            stock=0, 
                            price_delta=0
                        )
                    except Exception as e:
                        print(f"Warning: Could not create variant combination {key}: {e}")
                        continue
                        
                try:
                    vc.stock = max(0, int(stock))
                    vc.save()
                except (ValueError, TypeError) as e:
                    print(f"Warning: Invalid stock value {stock} for {key}: {e}")
                    continue
            except Exception as e:
                print(f"Warning: Could not process inventory for {key}: {e}")
                continue

    def create(self, validated_data):
        combos = validated_data.pop("variants_update", [])
        inv_map = validated_data.pop("variant_inventory_update", {})
        option_groups = validated_data.pop("option_groups_update", [])
        base_stock = validated_data.pop("stock", None)
        assets = validated_data.pop("assets_update", [])
        product = super().create(validated_data)
        
        # Create option groups first if provided
        if option_groups:
            self._create_option_groups_from_data(product, option_groups)
        
        # apply variants and inventory
        self._upsert_variants(product, combos)
        self._apply_variant_inventory(product, inv_map)
        # If there are any variants after updates, compute stock from them; otherwise use provided base_stock
        if product.variants.exists():
            product.recalculate_stock_from_variants(commit=True)
        elif base_stock is not None:
            try:
                product.stock = max(0, int(base_stock))
                product.save(update_fields=["stock"])
            except Exception:
                pass
        self._apply_assets(product, assets)
        return product

    def update(self, instance, validated_data):
        combos = validated_data.pop("variants_update", [])
        inv_map = validated_data.pop("variant_inventory_update", {})
        option_groups = validated_data.pop("option_groups_update", [])
        base_stock = validated_data.pop("stock", None)
        assets = validated_data.pop("assets_update", None)
        product = super().update(instance, validated_data)
        
        # Update option groups if provided
        if option_groups is not None:
            self._create_option_groups_from_data(product, option_groups)
        
        self._upsert_variants(product, combos)
        self._apply_variant_inventory(product, inv_map)
        # After variant changes, recompute if variants exist, else apply base_stock if provided
        if product.variants.exists():
            product.recalculate_stock_from_variants(commit=True)
        elif base_stock is not None:
            try:
                product.stock = max(0, int(base_stock))
                product.save(update_fields=["stock"])
            except Exception:
                pass
        if assets is not None:
            self._apply_assets(product, assets)
        return product
