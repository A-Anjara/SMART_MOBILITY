from django.urls import path
from . import views

urlpatterns = [
    path('vehicules/', views.vehicules_api, name='vehicules_api'),
    path('vehicules/<int:vehicule_id>/', views.detail_vehicule_api, name='detail_vehicule_api'),
    path('localites/', views.localites_api, name='localites_api'),
]