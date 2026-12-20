
from rest_framework import serializers

from .models import ApprovalRequest
from catalogue.models import CountryProduct, PackSize


class ApprovalRequestSerializer(serializers.ModelSerializer):

    # Product and country information
    product_name = serializers.CharField(
        source="country_product.product.name",
        read_only=True
    )

    country_name = serializers.CharField(
        source="country_product.country.name",
        read_only=True
    )

    # User information
    created_by_email = serializers.EmailField(
        source="created_by.email",
        read_only=True
    )

    reviewed_by_email = serializers.EmailField(
        source="reviewed_by.email",
        read_only=True
    )

    # Display pack-size labels instead of IDs
    requested_pack_sizes = serializers.SlugRelatedField(
        many=True,
        slug_field="label",
        queryset=PackSize.objects.all(),
        required=False
    )

    class Meta:
        model = ApprovalRequest

        fields = [
            "id",
            "country_product",
            "product_name",
            "country_name",
            "request_type",
            "requested_is_available",
            "requested_pack_sizes",
            "status",
            "created_by",
            "created_by_email",
            "reviewed_by",
            "reviewed_by_email",
            "reviewed_at",
            "rejection_reason",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "created_by",
            "created_by_email",
            "reviewed_by",
            "reviewed_by_email",
            "reviewed_at",
            "rejection_reason",
            "created_at",
        ]

    def validate(self, attrs):
        user = self.context["request"].user

        country_product = attrs["country_product"]
        request_type = attrs["request_type"]

        # Country Admin can only submit requests for their country
        if country_product.country_id != user.country_id:
            raise serializers.ValidationError(
                "You can submit requests only for your assigned country."
            )

        # Prevent multiple pending requests for the same product/country
        if ApprovalRequest.objects.filter(
            country_product=country_product,
            status=ApprovalRequest.Status.PENDING
        ).exists():
            raise serializers.ValidationError(
                "A pending request already exists for this product and country."
            )

        pack_sizes = attrs.get("requested_pack_sizes", [])

        if request_type == ApprovalRequest.RequestType.ACTIVATE:

            if attrs.get("requested_is_available") is not True:
                raise serializers.ValidationError(
                    "Activation request must set availability to true."
                )

            if not pack_sizes:
                raise serializers.ValidationError(
                    "Select at least one pack size for activation."
                )

        elif request_type == ApprovalRequest.RequestType.DEACTIVATE:

            if attrs.get("requested_is_available") is not False:
                raise serializers.ValidationError(
                    "Deactivation request must set availability to false."
                )

        elif request_type == ApprovalRequest.RequestType.CHANGE_PACK_SIZES:

            if not pack_sizes:
                raise serializers.ValidationError(
                    "Select at least one pack size."
                )

        return attrs


class ApprovalReviewSerializer(serializers.Serializer):

    action = serializers.ChoiceField(
        choices=["APPROVE", "REJECT"]
    )

    rejection_reason = serializers.CharField(
        required=False,
        allow_blank=True
    )

    def validate(self, attrs):
        if attrs["action"] == "REJECT":
            if not attrs.get("rejection_reason", "").strip():
                raise serializers.ValidationError({
                    "rejection_reason": "Please provide a rejection reason."
                })

        return attrs
