from django.db import models
from organizations.models import Organization
from core.models import City, Skill, Interest


class Opportunity(models.Model):
    CATEGORY_CHOICES = [
        ('education', 'Освіта'),
        ('healthcare', 'Охорона здоров\'я'),
        ('environment', 'Екологія'),
        ('social', 'Соціальна допомога'),
        ('culture', 'Культура'),
        ('sports', 'Спорт'),
        ('other', 'Інше'),
    ]
    
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name='opportunities')
    title = models.CharField(max_length=200, verbose_name='Назва')
    description = models.TextField(verbose_name='Опис')
    volunteers_needed = models.PositiveIntegerField(verbose_name='Кількість волонтерів')
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='other', verbose_name='Категорія')
    city = models.ForeignKey(City, on_delete=models.SET_NULL, null=True, blank=True, related_name='opportunities')
    interests = models.ManyToManyField(Interest, blank=True, related_name='opportunities')
    skills = models.ManyToManyField(Skill, blank=True, related_name='opportunities')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Можливість'
        verbose_name_plural = 'Можливості'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['city', 'category']),
            models.Index(fields=['-created_at']),
        ]
    
    def __str__(self):
        return self.title

