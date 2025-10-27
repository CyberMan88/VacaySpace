"""
URL routing для Stats API
"""
from django.urls import path
from . import views

urlpatterns = [
    # Health check
    path('health', views.health_check, name='health'),
    
    # Authentication
    path('auth/login', views.login, name='login'),
    path('auth/logout', views.logout, name='logout'),
    
    # Statistics
    path('stats/vacations', views.vacation_stats, name='vacation_stats'),
    path('stats/users', views.user_stats, name='user_stats'),
    path('stats/likes', views.like_stats, name='like_stats'),
    path('stats/likes-by-destination', views.likes_by_destination, name='likes_by_destination'),
]
