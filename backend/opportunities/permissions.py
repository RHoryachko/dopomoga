from rest_framework import permissions


class IsOpportunityOwnerOrAdmin(permissions.BasePermission):
    """Дозволяє доступ тільки власнику можливості або адміністратору"""
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        if hasattr(request.user, 'organization'):
            return obj.organization == request.user.organization
        return False


class CanCreateOpportunity(permissions.BasePermission):
    """Дозволяє створювати можливості тільки організаціям та адміністраторам"""
    
    def has_permission(self, request, view):
        if view.action == 'create':
            return (
                request.user.is_staff or
                (request.user.is_authenticated and request.user.is_organization)
            )
        return True

