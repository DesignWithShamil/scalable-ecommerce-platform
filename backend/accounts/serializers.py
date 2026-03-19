import random
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.core.mail import send_mail
from rest_framework.authtoken.models import Token
from .models import EmailOTP
from rest_framework import serializers

# ----------------------------
# REGISTER
# ----------------------------
class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate_email(self, value):
        if User.objects.filter(email=value, is_active=True).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def create(self, validated_data):
        email = validated_data["email"]

        # Delete old OTPs for this email
        EmailOTP.objects.filter(email=email, purpose="register").delete()

        otp = str(random.randint(100000, 999999))

        # Store temporary data inside OTP table
        EmailOTP.objects.create(
            email=email,
            otp=otp,
            purpose="register",
            username=validated_data["username"],
            password=validated_data["password"],
        )

        send_mail(
            "Registration OTP",
            f"Your OTP is {otp}",
            "yourgmail@gmail.com",
            [email],
        )

        return validated_data


# ----------------------------
# VERIFY OTP
# ----------------------------
class VerifyOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField()

    def validate(self, data):
        try:
            otp_obj = EmailOTP.objects.filter(
                email=data['email'],
                purpose="register"
            ).latest('created_at')
        except EmailOTP.DoesNotExist:
            raise serializers.ValidationError({"message": "Invalid email or OTP"})

        if otp_obj.is_expired():
            raise serializers.ValidationError({"message": "OTP expired"})

        if otp_obj.otp != data['otp']:
            raise serializers.ValidationError({"message": "Invalid OTP"})

        # Create the user now
        from django.contrib.auth.models import User
        user = User.objects.create_user(
            username=otp_obj.username,
            email=otp_obj.email,
            password=otp_obj.password,
            is_active=True
        )

        otp_obj.delete()

        return {"message": "Account verified successfully"}

# ----------------------------
# LOGIN
# ----------------------------
class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        try:
            user = User.objects.get(email=data['email'])
        except User.DoesNotExist:
            raise serializers.ValidationError({"message": "Invalid email or password"})

        user = authenticate(username=user.username, password=data['password'])
        if not user:
            raise serializers.ValidationError({"message": "Invalid email or password"})

        if not user.is_active:
            raise serializers.ValidationError({"message": "Account not verified"})

        token, _ = Token.objects.get_or_create(user=user)

        # 👇 Determine role
        if user.is_superuser:
            role = "admin"
        elif user.is_staff:
            role = "staff"
        else:
            role = "customer"

        return {
            "token": token.key,
            "username": user.username,
            "email": user.email,
            "role": role,
            "is_superuser": user.is_superuser,
            "is_staff": user.is_staff,
            "message": "Login successful"
        }

# Step 1 → Email Submit
class PasswordResetEmailSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        # Check if the email exists in the User model
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email is not registered")
        return value

# Step 2 → OTP Submit
class PasswordResetOTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)

    def validate(self, attrs):
        email = attrs.get("email")
        otp = attrs.get("otp")

        # Get the latest OTP for this email and purpose 'reset'
        otp_obj = EmailOTP.objects.filter(email=email, otp=otp, purpose="reset").order_by("-created_at").first()

        if not otp_obj:
            raise serializers.ValidationError("Invalid OTP")

        if otp_obj.is_expired():
            otp_obj.delete()  # optional: remove expired OTP
            raise serializers.ValidationError("OTP has expired")

        return attrs
# Step 3 → New Password
class PasswordResetNewPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    new_password = serializers.CharField(min_length=6)

    def validate_email(self, value):
        # Ensure email exists
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email is not registered")
        return value
    



class UserProfileSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "role",
            "is_active",
            "is_superuser",
            "is_staff",
        ]

    def get_role(self, obj):
        if obj.is_superuser:
            return "admin"
        elif obj.is_staff:
            return "staff"
        else:
            return "customer"

    def update(self, instance, validated_data):
        # Read role from request data and map → is_superuser / is_staff
        role = self.context["request"].data.get("role")

        if role == "admin":
            instance.is_superuser = True
            instance.is_staff = True
        elif role == "staff":
            instance.is_superuser = False
            instance.is_staff = True
        elif role == "customer":
            instance.is_superuser = False
            instance.is_staff = False

        instance.username   = validated_data.get("username", instance.username)
        instance.email      = validated_data.get("email", instance.email)
        instance.is_active  = validated_data.get("is_active", instance.is_active)
        instance.save()
        return instance



