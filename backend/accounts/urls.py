from django.urls import path, include
from .views import *


urlpatterns = [
    # Auth APIs
    path('register/', register_api),
    path('verify-otp/', verify_otp_api),
    path('login/', login_api),
    path('logout/', logout_api),
    path('password-reset/', password_reset_api),
    path("profile/", user_profile),
    path("users/", all_users_api, name="all_users"),
path("users/<str:username>/update/", update_user_api, name="update_user"),
path("users/<str:username>/delete/", delete_user_api, name="delete_user"),
]