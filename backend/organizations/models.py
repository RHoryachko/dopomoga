from django.db import models
from accounts.models import User


class Organization(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='organization')
    name = models.CharField(max_length=200, verbose_name='Назва організації')
    description = models.TextField(blank=True, verbose_name='Опис')
    website = models.URLField(blank=True, verbose_name='Веб-сайт')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Організація'
        verbose_name_plural = 'Організації'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.name

