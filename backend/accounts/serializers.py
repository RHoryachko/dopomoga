from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User
from core.serializers import CitySerializer, SkillSerializer, InterestSerializer
from core.models import City, Interest, Skill


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2', 'role', 
                  'first_name', 'last_name', 'city', 'interests', 'skills',
                  'organization_name', 'organization_description', 'organization_website')
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    organization_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    organization_description = serializers.CharField(write_only=True, required=False, allow_blank=True)
    organization_website = serializers.URLField(write_only=True, required=False, allow_blank=True)
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Паролі не співпадають"})
        
        if attrs.get('role') == 'organization':
            if not attrs.get('organization_name'):
                raise serializers.ValidationError({"organization_name": "Назва організації обов'язкова"})
        
        return attrs
    
    def create(self, validated_data):
        organization_name = validated_data.pop('organization_name', None)
        organization_description = validated_data.pop('organization_description', None)
        organization_website = validated_data.pop('organization_website', None)
        password = validated_data.pop('password')
        validated_data.pop('password2')
        
        # Виділяємо ManyToMany поля
        skills = validated_data.pop('skills', [])
        interests = validated_data.pop('interests', [])
        
        user = User.objects.create_user(
            password=password,
            **validated_data
        )
        
        # Встановлюємо ManyToMany поля
        if skills:
            user.skills.set(skills)
        if interests:
            user.interests.set(interests)
        
        if user.role == 'organization' and organization_name:
            from organizations.models import Organization
            Organization.objects.create(
                user=user,
                name=organization_name,
                description=organization_description or '',
                website=organization_website or ''
            )
        
        return user


class UserProfileSerializer(serializers.ModelSerializer):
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
    organization = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role', 'first_name', 'last_name',
                  'city', 'city_id', 'interests', 'interests_ids', 'skills', 'skills_ids',
                  'organization', 'created_at', 'updated_at')
        read_only_fields = ('id', 'username', 'role', 'created_at', 'updated_at')
    
    def get_organization(self, obj):
        if hasattr(obj, 'organization'):
            from organizations.serializers import OrganizationSerializer
            return OrganizationSerializer(obj.organization).data
        return None
    


class UserListSerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)
    interests = InterestSerializer(many=True, read_only=True)
    skills = SkillSerializer(many=True, read_only=True)
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role', 'first_name', 'last_name', 'city', 'interests', 'skills')

