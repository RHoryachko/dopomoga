from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.db.models import Q
from .models import Opportunity
from .serializers import OpportunitySerializer, OpportunityListSerializer
from .permissions import IsOpportunityOwnerOrAdmin, CanCreateOpportunity


class OpportunityViewSet(viewsets.ModelViewSet):
    """CRUD для можливостей"""
    queryset = Opportunity.objects.select_related('organization', 'city').prefetch_related('interests', 'skills').all()
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, CanCreateOpportunity]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return OpportunityListSerializer
        return OpportunitySerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), CanCreateOpportunity()]
        return [permissions.AllowAny()]
    
    def get_queryset(self):
        queryset = self.queryset
        
        # Фільтрація за містом
        city = self.request.query_params.get('city', None)
        if city:
            queryset = queryset.filter(city_id=city)
        
        # Фільтрація за навичками
        skills = self.request.query_params.getlist('skills', [])
        if skills:
            queryset = queryset.filter(skills__id__in=skills).distinct()
        
        # Фільтрація за інтересами
        interests = self.request.query_params.getlist('interests', [])
        if interests:
            queryset = queryset.filter(interests__id__in=interests).distinct()
        
        # Фільтрація за категорією
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
        
        # Для організацій - показуємо тільки свої можливості
        user = self.request.user
        if user.is_authenticated and hasattr(user, 'organization') and not user.is_staff:
            if self.action == 'my_opportunities':
                queryset = queryset.filter(organization=user.organization)
        
        return queryset
    
    def perform_create(self, serializer):
        if not hasattr(self.request.user, 'organization') and not self.request.user.is_staff:
            raise permissions.PermissionDenied("Тільки організації можуть створювати можливості")
        
        if self.request.user.is_staff:
            # Адміністратор може вказати організацію вручну
            organization = serializer.validated_data.get('organization')
            if not organization:
                raise ValidationError("Потрібно вказати організацію")
        else:
            # Автоматично встановлюємо організацію з профілю користувача
            serializer.save(organization=self.request.user.organization)
    
    def perform_update(self, serializer):
        instance = self.get_object()
        if not (self.request.user.is_staff or 
                (hasattr(self.request.user, 'organization') and 
                 instance.organization == self.request.user.organization)):
            raise permissions.PermissionDenied("Ви можете редагувати тільки свої можливості")
        serializer.save()
    
    def perform_destroy(self, instance):
        if not (self.request.user.is_staff or 
                (hasattr(self.request.user, 'organization') and 
                 instance.organization == self.request.user.organization)):
            raise permissions.PermissionDenied("Ви можете видаляти тільки свої можливості")
        instance.delete()
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_opportunities(self, request):
        """Отримати власні можливості (для організацій)"""
        if not hasattr(request.user, 'organization') and not request.user.is_staff:
            return Response(
                {'error': 'Тільки організації можуть переглядати свої можливості'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Фільтруємо можливості тільки для поточної організації
        queryset = self.get_queryset()
        if request.user.is_staff:
            # Адміністратори бачать всі можливості
            pass
        else:
            # Організації бачать тільки свої можливості
            queryset = queryset.filter(organization=request.user.organization)
        
        queryset = self.filter_queryset(queryset)
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

