from rest_framework.permissions import BasePermission, SAFE_METHODS

class AdminOnly(BasePermission):
    """
    Allow only admin (staff) users.
    """

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_superuser