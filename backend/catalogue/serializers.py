from rest_framework import serializers
from .models import Product
from .models import CountryProduct

class ProductSerializer(serializers.ModelSerializer):

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

class CountryProductSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    country_name = serializers.CharField(
        source="country.name",
        read_only=True
    )

    pack_sizes = serializers.StringRelatedField(many=True, read_only=True)

    class Meta:
        model = CountryProduct
        fields = [
            "id",
            "product",
            "product_name",
            "country",
            "country_name",
            "is_available",
            "pack_sizes",
        ]




class PublicProductSerializer(serializers.ModelSerializer):
    pack_sizes = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "pack_sizes",
        ]

    def get_pack_sizes(self, obj):
        country_product = self.context.get("country_product_map", {}).get(obj.id)

        if not country_product:
            return []

        return [
            pack_size.label
            for pack_size in country_product.pack_sizes.all()
        ]

