"""
Django models for VacaySpace statistics
Работают с существующей базой данных (SQLite в dev, MySQL в Docker)
"""
from django.db import models


class Role(models.Model):
    """Роли пользователей (Admin/User)"""
    name = models.CharField(max_length=50, unique=True)
    
    class Meta:
        db_table = 'roles'
        managed = False
    
    def __str__(self):
        return self.name


class User(models.Model):
    """Пользователи системы"""
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    role = models.ForeignKey(Role, on_delete=models.CASCADE, db_column='role_id')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'users'
        managed = False
    
    def __str__(self):
        return self.email


class Country(models.Model):
    """Страны"""
    name = models.CharField(max_length=100, unique=True)
    
    class Meta:
        db_table = 'countries'
        managed = False
    
    def __str__(self):
        return self.name


class Vacation(models.Model):
    """Отпуска/Путешествия"""
    destination = models.CharField(max_length=255)
    country = models.ForeignKey(Country, on_delete=models.CASCADE, db_column='country_id')
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    start_date = models.DateField()
    end_date = models.DateField()
    image_url = models.CharField(max_length=500, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'vacations'
        managed = False
    
    def __str__(self):
        return self.destination


class Like(models.Model):
    """Лайки пользователей"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id')
    vacation = models.ForeignKey(Vacation, on_delete=models.CASCADE, db_column='vacation_id')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'likes'
        managed = False
        unique_together = ('user', 'vacation')
    
    def __str__(self):
        return f"{self.user.email} likes {self.vacation.destination}"


class AuthToken(models.Model):
    """Authentication tokens - работает с multiple workers"""
    token = models.CharField(max_length=255, unique=True, db_index=True)
    user_id = models.IntegerField()
    email = models.EmailField()
    role = models.CharField(max_length=50)
    expires = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'auth_tokens'
        managed = True  # Django управляет этой таблицей
    
    def __str__(self):
        return f"Token for {self.email}"
