from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User as DjangoUser
from django.contrib.auth.hashers import check_password
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import User
from .serializers import UserSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Login endpoint - simple password check for custom User model"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Username and password are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        billing_user = User.objects.get(login=username, active=True)
        
        # Check password against billing user (plain text) or Django user (hashed)
        password_valid = False
        
        # First check plain password match (as stored in billing User model)
        if billing_user.password == password:
            password_valid = True
        else:
            # Try to check against Django user's hashed password
            try:
                django_user = DjangoUser.objects.get(username=username)
                if django_user.check_password(password):
                    password_valid = True
            except DjangoUser.DoesNotExist:
                pass
        
        if password_valid:
            # Create or get Django user for session management
            django_user, created = DjangoUser.objects.get_or_create(
                username=username,
                defaults={
                    'email': billing_user.email,
                    'first_name': billing_user.firsName,
                    'last_name': billing_user.lastName
                }
            )
            # Update password if it was created or if password changed
            if created or not django_user.check_password(password):
                django_user.set_password(password)
                django_user.save()
            
            login(request, django_user)
            
            serializer = UserSerializer(billing_user)
            return Response({
                'user': serializer.data,
                'message': 'Login successful'
            })
        else:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )
    except User.DoesNotExist:
        return Response(
            {'error': 'Invalid credentials'},
            status=status.HTTP_401_UNAUTHORIZED
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def logout_view(request):
    """Logout endpoint"""
    logout(request)
    return Response({'message': 'Logout successful'})


@api_view(['GET'])
@permission_classes([AllowAny])
def current_user_view(request):
    """Get current logged in user"""
    if not request.user.is_authenticated:
        return Response({'user': None})
    
    try:
        billing_user = User.objects.get(login=request.user.username)
        serializer = UserSerializer(billing_user)
        return Response({'user': serializer.data})
    except User.DoesNotExist:
        return Response({'user': None})


@api_view(['GET'])
@permission_classes([AllowAny])
def csrf_token_view(request):
    """Get CSRF token"""
    token = get_token(request)
    return Response({'csrfToken': token})

