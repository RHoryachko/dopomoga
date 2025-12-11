from django.contrib import admin
from .models import Organization


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'website', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('name', 'description', 'user__username')
    readonly_fields = ('created_at', 'updated_at')

