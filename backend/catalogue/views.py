
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated

from .models import Product
from .serializers import ProductSerializer
from accounts.permissions import IsSuperAdmin
from .models import CountryProduct
from .serializers import CountryProductSerializer
from accounts.permissions import IsCountryAdmin
from countries.models import Country
from .models import Product, CountryProduct
from .serializers import PublicProductSerializer


class ProductListCreateView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsSuperAdmin()]

        return [IsAuthenticated()]

    def perform_create(self, serializer):
        product = serializer.save()

        from countries.models import Country
        from .models import CountryProduct

        countries = Country.objects.all()

        CountryProduct.objects.bulk_create([
            CountryProduct(
                product=product,
                country=country,
                is_available=False
            )
            for country in countries
        ])



class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.request.method in ["PUT", "PATCH", "DELETE"]:
            return [IsAuthenticated(), IsSuperAdmin()]

        return [IsAuthenticated()]


class MyCountryProductsView(generics.ListAPIView):
    serializer_class = CountryProductSerializer
    permission_classes = [IsAuthenticated, IsCountryAdmin]

    def get_queryset(self):
        return CountryProduct.objects.filter(
            country=self.request.user.country
        ).select_related(
            "product",
            "country"
        ).prefetch_related(
            "pack_sizes"
        ).order_by("product__name")


class PublicProductListView(generics.ListAPIView):
    serializer_class = PublicProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        country_code = self.request.query_params.get("country")

        if not country_code:
            raise ValidationError({
                "country": "Country code is required."
            })

        country = Country.objects.filter(
            code__iexact=country_code
        ).first()

        if not country:
            raise ValidationError({
                "country": "Invalid country code."
            })

        self.country_product_map = {
            config.product_id: config
            for config in CountryProduct.objects.filter(
                country=country,
                is_available=True,
                product__is_active=True,
            ).prefetch_related("pack_sizes")
        }

        return Product.objects.filter(
            id__in=self.country_product_map.keys(),
            is_active=True
        ).order_by("name")

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["country_product_map"] = getattr(
            self, "country_product_map", {}
        )
        return context