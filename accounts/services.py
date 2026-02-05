from django.contrib.auth import authenticate
from rest_framework.exceptions import AuthenticationFailed
from .models import User


def authenticate_user(username, password):
    user = authenticate(username=username, password=password)
    if not user:
        raise AuthenticationFailed("Invalid username or password")
    return user


def create_user(data):
    return User.objects.create_user(**data)
