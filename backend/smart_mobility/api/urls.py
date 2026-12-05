from django.urls import path
from . import views

urlpatterns = [
    path('vehicules/', views.vehicules_resume_api, name='vehicules_resume_api'),
    path('vehicules/inscription/', views.inscrire_vehicule_api, name='inscrire_vehicule_api'),
    path('localites/', views.localites_api, name='localites_api'),
    path("vehicules/<int:vehicule_id>/", views.detail_vehicule_api, name="detail_vehicule_api"),
    path("chat/", views.chat_kodiaragna_api, name="chat_kodiaragna_api"),
    path("vehicules/<int:vehicule_id>/ticket/", views.ticket_vehicule_api, name="ticket_vehicule_api"),

]