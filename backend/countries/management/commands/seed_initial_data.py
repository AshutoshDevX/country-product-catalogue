
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from countries.models import Country
from catalogue.models import PackSize


class Command(BaseCommand):
    help = "Seed initial countries and pack sizes"

    def handle(self, *args, **kwargs):

        countries = [
            {"name": "Ghana", "code": "GH"},
            {"name": "Kenya", "code": "KE"},
            {"name": "Uganda", "code": "UG"},
        ]

        pack_sizes = [
            {"label": "200 g", "weight_in_grams": 200},
            {"label": "450 g", "weight_in_grams": 450},
            {"label": "1 kg", "weight_in_grams": 1000},
            {"label": "25 kg", "weight_in_grams": 25000},
            {"label": "50 kg", "weight_in_grams": 50000},
        ]

        for country in countries:
            Country.objects.update_or_create(
                code=country["code"],
                defaults={"name": country["name"]},
            )

        for pack_size in pack_sizes:
            PackSize.objects.update_or_create(
                weight_in_grams=pack_size["weight_in_grams"],
                defaults={"label": pack_size["label"]},
            )

        User = get_user_model()

        # Create Super Admin
        User.objects.get_or_create(
            email="superadmin@example.com",
            defaults={
                "username": "superadmin",
                "role": "SUPER_ADMIN",
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            }
        )

        super_admin = User.objects.get(email="superadmin@example.com")

        if not super_admin.has_usable_password():
            super_admin.set_password("Admin@12345")
            super_admin.save()

        # Create Country Admins
        country_admins = [
            {
                "username": "ghanaadmin",
                "email": "ghana.admin@example.com",
                "country_code": "GH",
            },
            {
                "username": "kenyaadmin",
                "email": "kenya.admin@example.com",
                "country_code": "KE",
            },
            {
                "username": "ugandaadmin",
                "email": "uganda.admin@example.com",
                "country_code": "UG",
            },
        ]

        for admin in country_admins:
            country = Country.objects.get(code=admin["country_code"])

            user, created = User.objects.get_or_create(
                email=admin["email"],
                defaults={
                    "username": admin["username"],
                    "role": "COUNTRY_ADMIN",
                    "country": country,
                    "is_active": True,
                }
            )

            if created:
                user.set_password("Admin@12345")
                user.save()
        self.stdout.write(
            self.style.SUCCESS("Initial master data seeded successfully!")
        )
