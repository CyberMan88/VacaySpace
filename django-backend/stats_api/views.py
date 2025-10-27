"""
API Views для статистики VacaySpace
Только для админов!
"""
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Count
from django.utils import timezone
from datetime import date, timedelta
import bcrypt
import secrets

from .models import User, Vacation, Like, AuthToken
from .serializers import (
    LoginSerializer,
    VacationStatsSerializer,
    UserStatsSerializer,
    LikeStatsSerializer,
    LikesByDestinationSerializer
)


@csrf_exempt
@api_view(['POST'])
def login(request):
    """Вход в систему - только для админов, возвращает токен"""
    serializer = LoginSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    email = serializer.validated_data['email']
    password = serializer.validated_data['password']
    
    try:
        user = User.objects.select_related('role').get(email=email)
        
        # Проверка пароля
        if bcrypt.checkpw(password.encode('utf-8'), user.password.encode('utf-8')):
            # Проверка что пользователь - админ
            if user.role.name != 'Admin':
                return Response({
                    'error': 'Access denied. Admin only.',
                    'error_he': 'גישה נדחתה. למנהלים בלבד'
                }, status=status.HTTP_403_FORBIDDEN)
            
            # Генерируем токен для cross-origin requests
            token = secrets.token_urlsafe(32)
            expires = timezone.now() + timedelta(hours=24)
            
            # Сохраняем токен в БД (работает с multiple workers)
            AuthToken.objects.create(
                token=token,
                user_id=user.id,
                email=user.email,
                role=user.role.name,
                expires=expires
            )
            
            return Response({
                'message': 'Login successful',
                'token': token,
                'user': {
                    'id': user.id,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'role': user.role.name
                }
            })
        else:
            return Response({
                'error': 'Invalid credentials',
                'error_he': 'פרטי התחברות שגויים'
            }, status=status.HTTP_401_UNAUTHORIZED)
            
    except User.DoesNotExist:
        return Response({
            'error': 'Invalid credentials',
            'error_he': 'פרטי התחברות שגויים'
        }, status=status.HTTP_401_UNAUTHORIZED)


def verify_token(request):
    """Проверка токена из БД - работает с multiple workers"""
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None
    
    token_str = auth_header[7:]  # Remove 'Bearer '
    
    try:
        token = AuthToken.objects.get(token=token_str)
        
        # Проверка срока действия
        if timezone.now() > token.expires:
            token.delete()  # Удаляем истекший токен
            return None
        
        return {
            'user_id': token.user_id,
            'email': token.email,
            'role': token.role
        }
    except AuthToken.DoesNotExist:
        return None


@csrf_exempt
@api_view(['POST'])
def logout(request):
    """Выход из системы - удаление токена из БД"""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        token_str = auth_header[7:]
        AuthToken.objects.filter(token=token_str).delete()
    
    return Response({
        'message': 'Logout successful',
        'message_he': 'התנתקות הצליחה'
    })


@api_view(['GET'])
def vacation_stats(request):
    """Статистика по отпускам: прошлые, текущие, будущие"""
    user_data = verify_token(request)
    if not user_data:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    today = date.today()
    
    past_count = Vacation.objects.filter(end_date__lt=today).count()
    ongoing_count = Vacation.objects.filter(start_date__lte=today, end_date__gte=today).count()
    future_count = Vacation.objects.filter(start_date__gt=today).count()
    
    data = {
        'past_vacations': past_count,
        'on_going_vacations': ongoing_count,
        'future_vacations': future_count
    }
    
    serializer = VacationStatsSerializer(data)
    return Response(serializer.data)


@api_view(['GET'])
def user_stats(request):
    """Статистика по пользователям"""
    user_data = verify_token(request)
    if not user_data:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    total = User.objects.count()
    
    data = {'total_users': total}
    serializer = UserStatsSerializer(data)
    return Response(serializer.data)


@api_view(['GET'])
def like_stats(request):
    """Общее количество лайков"""
    user_data = verify_token(request)
    if not user_data:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    total = Like.objects.count()
    
    data = {'total_likes': total}
    serializer = LikeStatsSerializer(data)
    return Response(serializer.data)


@api_view(['GET'])
def likes_by_destination(request):
    """Распределение лайков по направлениям"""
    user_data = verify_token(request)
    if not user_data:
        return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
    
    # Группируем лайки по отпускам и считаем
    likes_data = (
        Vacation.objects
        .annotate(like_count=Count('like'))
        .filter(like_count__gt=0)
        .values('destination', 'like_count')
        .order_by('-like_count')
    )
    
    # Форматируем данные
    result = [
        {'destination': item['destination'], 'likes': item['like_count']}
        for item in likes_data
    ]
    
    serializer = LikesByDestinationSerializer(result, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def health_check(request):
    """Проверка здоровья Django API"""
    return Response({
        'status': 'healthy',
        'version': 'Django 5.2.7',
        'message': 'VacaySpace Django Stats API is running on port 5002',
        'hebrew': 'שרת Django פועל בהצלחה על פורט 5002'
    })
