from rest_framework import serializers
from .models import Organization
from accounts.serializers import UserListSerializer


class OrganizationSerializer(serializers.ModelSerializer):
    user = UserListSerializer(read_only=True)
    
    class Meta:
        model = Organization
        fields = ('id', 'user', 'name', 'description', 'website', 'created_at', 'updated_at')
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')


class OrganizationCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ('name', 'description', 'website')

