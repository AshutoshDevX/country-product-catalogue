
from django.conf import settings
from django.db import models


class ApprovalRequest(models.Model):

    class RequestType(models.TextChoices):
        ACTIVATE = "ACTIVATE", "Activate"
        DEACTIVATE = "DEACTIVATE", "Deactivate"
        CHANGE_PACK_SIZES = "CHANGE_PACK_SIZES", "Change Pack Sizes"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    country_product = models.ForeignKey(
        "catalogue.CountryProduct",
        on_delete=models.CASCADE,
        related_name="approval_requests",
    )

    request_type = models.CharField(
        max_length=20,
        choices=RequestType.choices,
    )

    requested_is_available = models.BooleanField(
        null=True,
        blank=True,
    )

    requested_pack_sizes = models.ManyToManyField(
        "catalogue.PackSize",
        related_name="approval_requests",
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="submitted_approval_requests",
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="reviewed_approval_requests",
        null=True,
        blank=True,
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"{self.request_type} - "
            f"{self.country_product.product.name} - "
            f"{self.country_product.country.name}"
        )
