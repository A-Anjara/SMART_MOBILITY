from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from .models import Vehicule


@require_http_methods(["GET"])
def vehicules_resume_api(request):
    vehicules = Vehicule.objects.all().order_by('-date_enregistrement')

    liste_vehicules = [
        {
            "type": v.categorie,
            "date_inscription": v.date_enregistrement.strftime("%Y-%m-%d %H:%M:%S"),
        }
        for v in vehicules
    ]

    return JsonResponse({
        "total_vehicules": vehicules.count(),
        "vehicules": liste_vehicules,
    }, status=200)
