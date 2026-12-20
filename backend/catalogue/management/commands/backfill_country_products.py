
from django.core.management.base import BaseCommand

from catalogue.models import Product, CountryProduct
from countries.models import Country


class Command(BaseCommand):
    help = "Create missing country configurations for all products"

    def handle(self, *args, **kwargs):
        products = Product.objects.all()
        countries = Country.objects.all()

        configurations = []

        for product in products:
            for country in countries:
                configurations.append(
                    CountryProduct(
                        product=product,
                        country=country,
                        is_available=False
                    )
                )

        created = CountryProduct.objects.bulk_create(
            configurations,
            ignore_conflicts=True
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"Country configurations processed. "
                f"Created {len(created)} records."
            )
        )
