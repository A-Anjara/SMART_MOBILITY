from django.urls import path
from . import views

urlpatterns = [
    path('vehicules/', views.vehicules_resume_api, name='vehicules_resume_api'),
    path('vehicules/inscription/', views.inscrire_vehicule_api, name='inscrire_vehicule_api'),
    path('localites/', views.localites_api, name='localites_api'),
    path('csrf/', views.csrf_token_api, name='csrf_token_api'),
]