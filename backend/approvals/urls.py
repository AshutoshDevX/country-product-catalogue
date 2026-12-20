
from django.urls import path

from .views import (
    ApprovalRequestCreateView,
    ApprovalRequestListView,
    ApprovalRequestReviewView,
)

urlpatterns = [
    path(
        "requests/",
        ApprovalRequestCreateView.as_view(),
        name="create_approval_request"
    ),
    path(
        "requests/all/",
        ApprovalRequestListView.as_view(),
        name="list_approval_requests"
    ),
    path(
        "requests/<int:pk>/review/",
        ApprovalRequestReviewView.as_view(),
        name="review_approval_request"
    ),
]
