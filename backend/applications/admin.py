from django.contrib import admin
from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('volunteer', 'opportunity', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('volunteer__username', 'opportunity__title', 'motivation_letter')
    readonly_fields = ('created_at', 'updated_at')

