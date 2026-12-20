
from django.db import models


class Product(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class PackSize(models.Model):
    label = models.CharField(max_length=20, unique=True)
    weight_in_grams = models.PositiveIntegerField(unique=True)

    def __str__(self):
        return self.label


class CountryProduct(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="country_configurations",
    )

    country = models.ForeignKey(
        "countries.Country",
        on_delete=models.CASCADE,
        related_name="product_configurations",
    )

    pack_sizes = models.ManyToManyField(
        PackSize,
        related_name="country_products",
        blank=True,
    )

    is_available = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["product", "country"],
                name="unique_product_country",
            )
        ]

    def __str__(self):
        return f"{self.product.name} - {self.country.name}"
