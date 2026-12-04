from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from .models import Vehicule


@require_http_methods(["GET"])
def vehicules_resume_api(request):
    vehicules = list(
        Vehicule.objects
        .select_related("chauffeur_principal")
        .order_by("-date_enregistrement")
    )

    nombre_expires = sum(
        vehicule.statut_global == "EXPIRE"
        for vehicule in vehicules
    )

    liste_vehicules = [
        {
            "type": v.categorie,
            "date_inscription": v.date_enregistrement.strftime("%Y-%m-%d %H:%M:%S"),
        }
        for v in vehicules
    ]

    return JsonResponse({
        "total_vehicules": len(vehicules),
        "total_vehicules_expires": nombre_expires,
        "vehicules": liste_vehicules,
    }, status=200)
