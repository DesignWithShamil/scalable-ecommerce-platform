from django.db import models
from django.utils import timezone
from datetime import timedelta


class EmailOTP(models.Model):
    email = models.EmailField(default="example@example.com")
    otp = models.CharField(max_length=6)
    purpose = models.CharField(max_length=20)  # "register" / "reset"
    username = models.CharField(max_length=150, null=True, blank=True)
    password = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def is_expired(self):
        return timezone.now() > self.created_at + timedelta(minutes=5)







