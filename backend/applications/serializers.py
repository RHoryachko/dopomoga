from rest_framework import serializers
from .models import Application
from accounts.serializers import UserListSerializer
from opportunities.serializers import OpportunityListSerializer


class ApplicationSerializer(serializers.ModelSerializer):
    volunteer = UserListSerializer(read_only=True)
    opportunity = OpportunityListSerializer(read_only=True)
    
    class Meta:
        model = Application
        fields = ('id', 'volunteer', 'opportunity', 'motivation_letter', 
                  'status', 'created_at', 'updated_at')
        read_only_fields = ('id', 'volunteer', 'status', 'created_at', 'updated_at')


class ApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ('opportunity', 'motivation_letter')
    
    def validate(self, attrs):
        opportunity = attrs.get('opportunity')
        volunteer = self.context['request'].user
        
        # Перевірка, чи вже є заявка на цю можливість
        if Application.objects.filter(volunteer=volunteer, opportunity=opportunity).exists():
            raise serializers.ValidationError(
                {'opportunity': 'Ви вже подали заявку на цю можливість'}
            )
        
        return attrs


class ApplicationStatusUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ('status',)
    
    def validate_status(self, value):
        if value not in ['pending', 'approved', 'rejected']:
            raise serializers.ValidationError("Невірний статус")
        return value

