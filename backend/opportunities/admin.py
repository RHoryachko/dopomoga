from django.contrib import admin
from .models import Opportunity


@admin.register(Opportunity)
class OpportunityAdmin(admin.ModelAdmin):
    list_display = ('title', 'organization', 'category', 'city', 'volunteers_needed', 'created_at')
    list_filter = ('category', 'city', 'created_at', 'organization')
    search_fields = ('title', 'description', 'organization__name')
    filter_horizontal = ('interests', 'skills')
    readonly_fields = ('created_at', 'updated_at')

