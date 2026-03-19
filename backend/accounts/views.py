from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
# from .permissions import AdminOnly
from rest_framework.response import Response
from rest_framework import status

from .permissions import AdminOnly
from .serializers import *
from django.contrib.auth.hashers import make_password
# from rest_framework.viewsets import ModelViewSet


@api_view(['POST'])
@permission_classes([AllowAny])
def register_api(request):
    serializer = RegisterSerializer(data=request.data)
    print(serializer)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "OTP sent"}, status=201)
    print(serializer.errors)   
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp_api(request):
    serializer = VerifyOTPSerializer(data=request.data)
    if serializer.is_valid():
        return Response(serializer.validated_data)
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        return Response(serializer.validated_data)
    return Response(serializer.errors, status=400)


@api_view(['POST'])
@permission_classes([AllowAny])
@permission_classes([IsAuthenticated])
def logout_api(request):
    """
    Logout user by deleting their auth token.
    """
    user = request.user

    try:
        # Delete the token to log out
        Token.objects.filter(user=user).delete()
        return Response({"message": "Logged out successfully"}, status=status.HTTP_200_OK)
    except:
        return Response({"error": "Failed to logout"}, status=status.HTTP_400_BAD_REQUEST)


# -----------------------------
# PASSWORD RESET API
# -----------------------------
@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_api(request):
    step = request.data.get("step")

    # -------------------------
    # STEP 1 → Email Submit
    # -------------------------
    if step == "email":
        serializer = PasswordResetEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']

        # Generate 6-digit OTP
        otp = str(random.randint(100000, 999999))

        # Create OTP entry
        EmailOTP.objects.create(email=email, otp=otp, purpose="reset")

        # Send OTP via email
        send_mail(
            "Your Password Reset OTP",
            f"Your OTP is {otp}. It expires in 5 minutes.",
            "yourgmail@gmail.com",
            [email],
            fail_silently=False
        )

        return Response(
            {"step": "otp", "message": "OTP sent to email"},
            status=status.HTTP_200_OK
        )

    # -------------------------
    # STEP 2 → OTP Submit
    # -------------------------
    elif step == "otp":
        serializer = PasswordResetOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Optionally, you can delete OTP after verification to prevent reuse
        email = serializer.validated_data['email']
        otp = serializer.validated_data['otp']
        otp_obj = EmailOTP.objects.filter(email=email, otp=otp, purpose="reset").first()
        if otp_obj:
            otp_obj.delete()

        return Response(
            {"step": "newpassword", "message": "OTP verified"},
            status=status.HTTP_200_OK
        )

    # -------------------------
    # STEP 3 → New Password Submit
    # -------------------------
    elif step == "newpassword":
        serializer = PasswordResetNewPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        new_password = serializer.validated_data['new_password']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Set new password
        user.password = make_password(new_password)
        user.save()

        # Delete all reset OTPs for this email
        EmailOTP.objects.filter(email=email, purpose="reset").delete()

        return Response(
            {"message": "Password reset successful"},
            status=status.HTTP_200_OK
        )

    # -------------------------
    # Invalid step
    # -------------------------
    return Response(
        {"error": "Invalid step"},
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    serializer = UserProfileSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)


# views.py

@api_view(['GET'])
@permission_classes([AdminOnly])
def all_users_api(request):
    users = User.objects.all().order_by("-date_joined")
    serializer = UserProfileSerializer(users, many=True)
    return Response({
        "total_users": users.count(),
        "users": serializer.data
    })


@api_view(['PUT'])
@permission_classes([AdminOnly])
def update_user_api(request, username):
    user = get_object_or_404(User, username=username)
    serializer = UserProfileSerializer(user, data=request.data, partial=True, context={"request": request})
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "User updated successfully.", "user": serializer.data})
    return Response(serializer.errors, status=400)


@api_view(['DELETE'])
@permission_classes([AdminOnly])
def delete_user_api(request, username):
    user = get_object_or_404(User, username=username)
    user.delete()
    return Response({"message": "User deleted successfully."}, status=204)