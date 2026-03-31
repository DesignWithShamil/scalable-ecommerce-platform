from rest_framework.permissions import BasePermission, SAFE_METHODS

class AdminOnly(BasePermission):
    """
    Allow only admin (staff) users.
    """

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_superuser

# class ReadOnlyForAllAdminEdit(BasePermission):
#     def has_permission(self, request, view):
#         # Safe methods (GET, HEAD, OPTIONS) allowed for everyone
#         if request.method in SAFE_METHODS:
#             return True
#         # Otherwise (POST, PUT, PATCH, DELETE) allow only admins
#         return request.user and request.user.is_staff

class ReadOnlyForAllAdminEdit(BasePermission):

    def has_permission(self, request, view):

        # Everyone can read
        if request.method in SAFE_METHODS:
            return True

        # Only staff or superuser can modify
        return (
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or request.user.is_superuser)
        )