"""
Serializers для REST API
"""
from rest_framework import serializers
from .models import User, Vacation, Like


class LoginSerializer(serializers.Serializer):
    """Сериализатор для входа"""
    email = serializers.EmailField()
    password = serializers.CharField()


class VacationStatsSerializer(serializers.Serializer):
    """Статистика по отпускам"""
    past_vacations = serializers.IntegerField()
    on_going_vacations = serializers.IntegerField()
    future_vacations = serializers.IntegerField()


class UserStatsSerializer(serializers.Serializer):
    """Статистика по пользователям"""
    total_users = serializers.IntegerField()


class LikeStatsSerializer(serializers.Serializer):
    """Статистика по лайкам"""
    total_likes = serializers.IntegerField()


class LikesByDestinationSerializer(serializers.Serializer):
    """Распределение лайков по направлениям"""
    destination = serializers.CharField()
    likes = serializers.IntegerField()
