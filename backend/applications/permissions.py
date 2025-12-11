from rest_framework import permissions


class CanChangeApplicationStatus(permissions.BasePermission):
    """Дозволяє змінювати статус заявки тільки організаціям та адміністраторам"""
    
    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        if hasattr(request.user, 'organization'):
            return obj.opportunity.organization == request.user.organization
        return False


class CanCreateApplication(permissions.BasePermission):
    """Дозволяє створювати заявки тільки волонтерам"""
    
    def has_permission(self, request, view):
        if view.action == 'create':
            return (
                request.user.is_authenticated and 
                request.user.is_volunteer
            )
        return True

