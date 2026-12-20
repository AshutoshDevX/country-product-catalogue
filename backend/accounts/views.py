from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from .serializers import UserSerializer
from .permissions import IsSuperAdmin

class LoginView(TokenObtainPairView):

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)

        if response.status_code == 200:
            from django.contrib.auth import get_user_model

            User = get_user_model()
            user = User.objects.get(email=request.data.get("email"))

            response.data["user"] = UserSerializer(user).data

        return response


class SuperAdminTestView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        return Response({
            "message": "Welcome Super Admin!",
            "email": request.user.email,
            "role": request.user.role
        })