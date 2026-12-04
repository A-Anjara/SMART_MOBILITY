from django.urls import path
from . import views

urlpatterns = [
    path('vehicules/', views.vehicules_resume_api, name='vehicules_resume_api'),
]