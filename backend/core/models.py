from django.db import models


class City(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name='Назва міста')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Місто'
        verbose_name_plural = 'Міста'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Skill(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name='Назва навички')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Навичка'
        verbose_name_plural = 'Навички'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Interest(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name='Назва інтересу')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Інтерес'
        verbose_name_plural = 'Інтереси'
        ordering = ['name']
    
    def __str__(self):
        return self.name

