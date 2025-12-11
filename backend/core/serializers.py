from rest_framework import serializers
from .models import City, Skill, Interest


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ('id', 'name', 'created_at')
        read_only_fields = ('id', 'created_at')


class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ('id', 'name', 'created_at')
        read_only_fields = ('id', 'created_at')


class InterestSerializer(serializers.ModelSerializer):
    class Meta:
        model = Interest
        fields = ('id', 'name', 'created_at')
        read_only_fields = ('id', 'created_at')

