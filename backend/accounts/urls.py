from django.urls import path
from .views import LoginView , SuperAdminTestView

urlpatterns = [
    path("login/", LoginView.as_view(), name="login"),
    path(
        "super-admin-test/",
        SuperAdminTestView.as_view(),
        name="super_admin_test"
    ),
]