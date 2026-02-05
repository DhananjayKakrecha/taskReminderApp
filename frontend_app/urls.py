from django.urls import path
from .views import login_page, signup_page, dashboard_page, tasks_page

urlpatterns = [
    path("", login_page),
    path("login/", login_page),
    path("signup/", signup_page),
    path("dashboard/", dashboard_page),
    path("tasks/", tasks_page),
]
