
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.db import models


class User(AbstractUser):

    class Role(models.TextChoices):
        SUPER_ADMIN = "SUPER_ADMIN", "Super Admin"
        COUNTRY_ADMIN = "COUNTRY_ADMIN", "Country Admin"

    email = models.EmailField(unique=True)

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.COUNTRY_ADMIN,
    )

    country = models.ForeignKey(
        "countries.Country",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def clean(self):
        super().clean()

        if self.role == self.Role.SUPER_ADMIN and self.country:
            raise ValidationError({
                "country": "Super Admin cannot have an assigned country."
            })

        if self.role == self.Role.COUNTRY_ADMIN and not self.country:
            raise ValidationError({
                "country": "Country Admin must have an assigned country."
            })

    def __str__(self):
        return self.email
