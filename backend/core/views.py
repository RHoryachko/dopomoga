from rest_framework import viewsets, permissions
from .models import City, Skill, Interest
from .serializers import CitySerializer, SkillSerializer, InterestSerializer


class CityViewSet(viewsets.ModelViewSet):
    """CRUD для міст (тільки адміністратори можуть змінювати)"""
    queryset = City.objects.all()
    serializer_class = CitySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class SkillViewSet(viewsets.ModelViewSet):
    """CRUD для навичок (тільки адміністратори можуть змінювати)"""
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class InterestViewSet(viewsets.ModelViewSet):
    """CRUD для інтересів (тільки адміністратори можуть змінювати)"""
    queryset = Interest.objects.all()
    serializer_class = InterestSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]

