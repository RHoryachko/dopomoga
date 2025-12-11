from rest_framework import serializers
from .models import Opportunity
from organizations.serializers import OrganizationSerializer
from core.serializers import CitySerializer, SkillSerializer, InterestSerializer
from core.models import City, Interest, Skill


class OpportunitySerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    city = CitySerializer(read_only=True)
    interests = InterestSerializer(many=True, read_only=True)
    skills = SkillSerializer(many=True, read_only=True)
    
    city_id = serializers.PrimaryKeyRelatedField(
        queryset=City.objects.all(), source='city', write_only=True, required=False, allow_null=True
    )
    interests_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Interest.objects.all(), source='interests', write_only=True, required=False
    )
    skills_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Skill.objects.all(), source='skills', write_only=True, required=False
    )
    
    class Meta:
        model = Opportunity
        fields = ('id', 'organization', 'title', 'description', 'volunteers_needed',
                  'category', 'city', 'city_id', 'interests', 'interests_ids',
                  'skills', 'skills_ids', 'created_at', 'updated_at')
        read_only_fields = ('id', 'organization', 'created_at', 'updated_at')


class OpportunityListSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)
    city = CitySerializer(read_only=True)
    interests = InterestSerializer(many=True, read_only=True)
    skills = SkillSerializer(many=True, read_only=True)
    
    class Meta:
        model = Opportunity
        fields = ('id', 'organization', 'title', 'description', 'volunteers_needed',
                  'category', 'city', 'interests', 'skills', 'created_at', 'updated_at')

