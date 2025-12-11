from django.contrib.auth.models import AbstractUser
from django.db import models
from core.models import City, Skill, Interest


class User(AbstractUser):
    ROLE_CHOICES = [
        ('volunteer', 'Волонтер'),
        ('organization', 'Організація'),
    ]
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='volunteer')
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='users')
    interests = models.ManyToManyField(Interest, blank=True, related_name='users')
    skills = models.ManyToManyField(Skill, blank=True, related_name='users')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Користувач'
        verbose_name_plural = 'Користувачі'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.username
    
    @property
    def is_volunteer(self):
        return self.role == 'volunteer'
    
    @property
    def is_organization(self):
        return self.role == 'organization'

