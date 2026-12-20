
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from django.utils import timezone
from django.shortcuts import get_object_or_404

from accounts.permissions import IsCountryAdmin, IsSuperAdmin
from .models import ApprovalRequest
from .serializers import (
    ApprovalRequestSerializer,
    ApprovalReviewSerializer,
)
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


class ApprovalRequestCreateView(generics.CreateAPIView):
    serializer_class = ApprovalRequestSerializer
    permission_classes = [IsAuthenticated, IsCountryAdmin]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ApprovalRequestListView(generics.ListAPIView):
    queryset = ApprovalRequest.objects.select_related(
        "country_product__product",
        "country_product__country",
        "created_by",
        "reviewed_by",
    ).prefetch_related("requested_pack_sizes")

    serializer_class = ApprovalRequestSerializer
    permission_classes = [IsAuthenticated, IsSuperAdmin]


class ApprovalRequestReviewView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request, pk):
        serializer = ApprovalReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        action = serializer.validated_data["action"]
        rejection_reason = serializer.validated_data.get(
            "rejection_reason", ""
        )

        with transaction.atomic():

            approval_request = get_object_or_404(
                ApprovalRequest.objects.select_for_update(),
                pk=pk
            )

            if approval_request.status != ApprovalRequest.Status.PENDING:
                return Response(
                    {"detail": "This request has already been reviewed."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            country_product = approval_request.country_product

            if action == "APPROVE":

                # Activation request
                if approval_request.request_type == (
                    ApprovalRequest.RequestType.ACTIVATE
                ):
                    country_product.is_available = True

                    country_product.save(update_fields=["is_available"])

                    country_product.pack_sizes.set(
                        approval_request.requested_pack_sizes.all()
                    )

                # Deactivation request
                elif approval_request.request_type == (
                    ApprovalRequest.RequestType.DEACTIVATE
                ):
                    country_product.is_available = False
                    country_product.save(update_fields=["is_available"])

                # Change pack sizes request
                elif approval_request.request_type == (
                    ApprovalRequest.RequestType.CHANGE_PACK_SIZES
                ):
                    country_product.pack_sizes.set(
                        approval_request.requested_pack_sizes.all()
                    )

                approval_request.status = ApprovalRequest.Status.APPROVED

            else:
                approval_request.status = ApprovalRequest.Status.REJECTED
                approval_request.rejection_reason = rejection_reason

            approval_request.reviewed_by = request.user
            approval_request.reviewed_at = timezone.now()

            approval_request.save()

        return Response(
            ApprovalRequestSerializer(approval_request).data,
            status=status.HTTP_200_OK
        )



class MyApprovalRequestsView(generics.ListAPIView):
    serializer_class = ApprovalRequestSerializer
    permission_classes = [IsAuthenticated, IsCountryAdmin]

    def get_queryset(self):
        return ApprovalRequest.objects.filter(
            created_by=self.request.user,
            country_product__country=self.request.user.country
        ).select_related(
            "country_product__product",
            "country_product__country",
            "created_by",
            "reviewed_by",
        ).prefetch_related(
            "requested_pack_sizes"
        ).order_by("-created_at")
