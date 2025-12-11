from rest_framework import permissions


class IsOrganizationOwnerOrAdmin(permissions.BasePermission):
    """Дозволяє доступ тільки власнику організації або адміністратору"""
    
    def has_object_permission(self, request, view, obj):
        return (
            request.user.is_staff or
            (hasattr(obj, 'user') and obj.user == request.user) or
            (obj == request.user.organization if hasattr(request.user, 'organization') else False)
        )

