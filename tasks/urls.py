from django.urls import path
from .views import (
    TaskListCreateAPIView,
    TaskDetailAPIView,
    TaskCompleteAPIView,
    TaskDashboardAPIView,
    TaskFilterAPIView,
)

urlpatterns = [
    path("", TaskListCreateAPIView.as_view()),
    path("<int:pk>/", TaskDetailAPIView.as_view()),
    path("<int:pk>/complete/", TaskCompleteAPIView.as_view()),
    path("dashboard/", TaskDashboardAPIView.as_view()),
    path("filter/", TaskFilterAPIView.as_view()),
]
