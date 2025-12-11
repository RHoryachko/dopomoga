from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Application
from .serializers import (
    ApplicationSerializer, 
    ApplicationCreateSerializer, 
    ApplicationStatusUpdateSerializer
)
from .permissions import CanChangeApplicationStatus, CanCreateApplication


class ApplicationViewSet(viewsets.ModelViewSet):
    """CRUD для заявок"""
    queryset = Application.objects.select_related(
        'volunteer', 'opportunity', 'opportunity__organization'
    ).prefetch_related(
        'volunteer__skills', 'volunteer__interests', 'volunteer__city'
    ).all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['motivation_letter']
    ordering_fields = ['created_at', 'status']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ApplicationCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return ApplicationStatusUpdateSerializer
        return ApplicationSerializer
    
    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated(), CanCreateApplication()]
        elif self.action in ['update', 'partial_update']:
            return [permissions.IsAuthenticated(), CanChangeApplicationStatus()]
        elif self.action == 'destroy':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]
    
    def get_queryset(self):
        user = self.request.user
        # Використовуємо базовий queryset з оптимізаціями
        queryset = Application.objects.select_related(
            'volunteer', 'opportunity', 'opportunity__organization'
        ).prefetch_related(
            'volunteer__skills', 'volunteer__interests', 'volunteer__city'
        )
        
        # Фільтрація за статусом
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Волонтери бачать тільки свої заявки
        if user.is_volunteer and not user.is_staff:
            queryset = queryset.filter(volunteer=user)
        # Організації бачать заявки на свої можливості
        elif user.is_organization and not user.is_staff:
            if hasattr(user, 'organization'):
                queryset = queryset.filter(opportunity__organization=user.organization)
        # Адміністратори бачать всі заявки
        
        return queryset
    
    def perform_create(self, serializer):
        # Автоматично встановлюємо волонтера з токену
        serializer.save(volunteer=self.request.user)
    
    def perform_update(self, serializer):
        instance = self.get_object()
        
        # Тільки організації та адміністратори можуть змінювати статус
        if not (self.request.user.is_staff or 
                (hasattr(self.request.user, 'organization') and 
                 instance.opportunity.organization == self.request.user.organization)):
            raise permissions.PermissionDenied("Ви не можете змінювати статус цієї заявки")
        
        serializer.save()
    
    def perform_destroy(self, instance):
        # Волонтери можуть видаляти тільки свої заявки зі статусом "Очікує"
        if self.request.user.is_volunteer and not self.request.user.is_staff:
            if instance.volunteer != self.request.user:
                raise permissions.PermissionDenied("Ви можете видаляти тільки свої заявки")
            if instance.status != 'pending':
                raise permissions.PermissionDenied("Можна видаляти тільки заявки зі статусом 'Очікує'")
        elif self.request.user.is_staff:
            # Адміністратори можуть видаляти будь-які заявки
            pass
        else:
            raise permissions.PermissionDenied("Ви не можете видаляти заявки")
        
        instance.delete()
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_applications(self, request):
        """Отримати власні заявки"""
        if request.user.is_volunteer:
            queryset = self.get_queryset().filter(volunteer=request.user)
        elif request.user.is_organization and hasattr(request.user, 'organization'):
            queryset = self.get_queryset().filter(opportunity__organization=request.user.organization)
        else:
            queryset = self.get_queryset()
        
        queryset = self.filter_queryset(queryset)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

