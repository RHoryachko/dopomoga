from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CityViewSet, SkillViewSet, InterestViewSet

router = DefaultRouter()
router.register(r'cities', CityViewSet, basename='city')
router.register(r'skills', SkillViewSet, basename='skill')
router.register(r'interests', InterestViewSet, basename='interest')

urlpatterns = [
    path('', include(router.urls)),
]

