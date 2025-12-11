from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Organization
from .serializers import OrganizationSerializer, OrganizationCreateUpdateSerializer
from .permissions import IsOrganizationOwnerOrAdmin


class OrganizationViewSet(viewsets.ModelViewSet):
    """CRUD для організацій"""
    queryset = Organization.objects.select_related('user').all()
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return OrganizationCreateUpdateSerializer
        return OrganizationSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]
    
    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and user.is_staff:
            return self.queryset
        elif user.is_authenticated and hasattr(user, 'organization'):
            return self.queryset.filter(user=user)
        return self.queryset
    
    def perform_create(self, serializer):
        # Організація створюється автоматично при реєстрації
        # Але адміністратор може створювати вручну
        if self.request.user.is_staff:
            serializer.save()
        else:
            raise permissions.PermissionDenied("Організація створюється автоматично при реєстрації")
    
    def perform_update(self, serializer):
        instance = self.get_object()
        if self.request.user.is_staff or instance.user == self.request.user:
            serializer.save()
        else:
            raise permissions.PermissionDenied("Ви можете редагувати тільки свою організацію")
    
    def perform_destroy(self, instance):
        if self.request.user.is_staff or instance.user == self.request.user:
            instance.delete()
        else:
            raise permissions.PermissionDenied("Ви можете видаляти тільки свою організацію")
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_organization(self, request):
        """Отримати власну організацію"""
        if not hasattr(request.user, 'organization'):
            return Response(
                {'error': 'У вас немає організації'},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = self.get_serializer(request.user.organization)
        return Response(serializer.data)

