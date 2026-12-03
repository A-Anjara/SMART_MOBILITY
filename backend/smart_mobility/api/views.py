import json
from datetime import datetime
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.db import transaction
from django.db.models import Q
from .models import Localite, Personne, Proprietaire, Chauffeur, Vehicule


def formater_vehicule(v, request=None):
    """Helper pour transformer un objet Vehicule en dictionnaire JSON propre."""
    photo_url = None
    if v.chauffeur_principal.photo:
        photo_url = request.build_absolute_uri(v.chauffeur_principal.photo.url) if request else v.chauffeur_principal.photo.url

    return {
        "id": v.id,
        "categorie": v.categorie,
        "numero_municipal": v.numero_municipal,
        "numero_chassis": v.numero_chassis,
        "qr_token_vehicule": v.qr_token_vehicule,
        "statut_global": v.statut_global,
        "proprietaire": {
            "nom": v.proprietaire.personne.nom,
            "prenom": v.proprietaire.personne.prenom,
            "numero_cin": v.proprietaire.personne.numero_cin,
            "telephone": v.proprietaire.personne.telephone,
            "arrondissement": v.proprietaire.localite.arrondissement if v.proprietaire.localite else None,
            "fokontany": v.proprietaire.localite.fokontany if v.proprietaire.localite else None,
            "adresse_exacte": v.proprietaire.adresse_exacte,
        },
        "chauffeur": {
            "nom": v.chauffeur_principal.personne.nom,
            "prenom": v.chauffeur_principal.personne.prenom,
            "numero_cin": v.chauffeur_principal.personne.numero_cin,
            "telephone": v.chauffeur_principal.personne.telephone,
            "photo_url": photo_url,
            "numero_permis_a": v.chauffeur_principal.numero_permis_a,
            "numero_certificat_capacite": v.chauffeur_principal.numero_certificat_capacite,
            "qr_token_chauffeur": v.chauffeur_principal.qr_token_chauffeur,
        },
        "documents": {
            "cahier_charges_general_signe": v.cahier_charges_general_signe,
            "cahier_charges_particulier_signe": v.cahier_charges_particulier_signe,
            "plaque_immatriculation": v.plaque_immatriculation,
            "numero_carte_grise": v.numero_carte_grise,
            "numero_carte_violette": v.numero_carte_violette,
            "attestation_conformite": v.attestation_conformite,
            "type_licence": v.type_licence,
            "date_expiration_licence": str(v.date_expiration_licence) if v.date_expiration_licence else None,
            "date_expiration_assurance": str(v.date_expiration_assurance) if v.date_expiration_assurance else None,
            "date_expiration_visite_technique": str(v.date_expiration_visite_technique) if v.date_expiration_visite_technique else None,
            "annee_patente": v.annee_patente,
            "annee_vignette_communale": v.annee_vignette_communale,
            "date_expiration_visite_communale": str(v.date_expiration_visite_communale) if v.date_expiration_visite_communale else None,
        },
        "date_enregistrement": v.date_enregistrement.isoformat(),
    }


def parse_bool(val):
    if isinstance(val, bool):
        return val
    if isinstance(val, str):
        return val.lower() in ['true', '1', 'on', 'oui']
    return False


@csrf_exempt
@require_http_methods(["GET", "POST"])
def vehicules_api(request):
    if request.method == "GET":
        qs = Vehicule.objects.select_related(
            'proprietaire__personne', 'proprietaire__localite', 'chauffeur_principal__personne'
        ).order_by('-date_enregistrement')

        recherche = request.GET.get('q', '').strip()
        categorie = request.GET.get('categorie', '').strip()

        if categorie in ['TUK_TUK', 'CYCLO_POUSSE']:
            qs = qs.filter(categorie=categorie)

        if recherche:
            qs = qs.filter(
                Q(numero_municipal__icontains=recherche)
                | Q(plaque_immatriculation__icontains=recherche)
                | Q(numero_chassis__icontains=recherche)
                | Q(proprietaire__personne__nom__icontains=recherche)
                | Q(proprietaire__personne__prenom__icontains=recherche)
                | Q(proprietaire__personne__numero_cin__icontains=recherche)
                | Q(chauffeur_principal__personne__nom__icontains=recherche)
            )

        tous = Vehicule.objects.all()
        total_tuk_tuks = tous.filter(categorie='TUK_TUK').count()
        total_cyclo_pousses = tous.filter(categorie='CYCLO_POUSSE').count()
        en_regle = sum(1 for v in tous if v.statut_global == 'EN_REGLE')

        return JsonResponse({
            "statistiques": {
                "total_tuk_tuks": total_tuk_tuks,
                "total_cyclo_pousses": total_cyclo_pousses,
                "en_regle": en_regle,
                "expires": tous.count() - en_regle,
            },
            "vehicules": [formater_vehicule(v, request) for v in qs]
        }, status=200)

    elif request.method == "POST":
        if request.content_type and 'application/json' in request.content_type:
            try:
                data = json.loads(request.body)
            except json.JSONDecodeError:
                return JsonResponse({"erreur": "Format JSON invalide"}, status=400)
        else:
            data = request.POST

        categorie = data.get('categorie')
        if categorie not in ['TUK_TUK', 'CYCLO_POUSSE']:
            return JsonResponse({"erreur": "Catégorie invalide ('TUK_TUK' ou 'CYCLO_POUSSE')"}, status=400)

        numero_chassis = data.get('numero_chassis', '').strip()
        if not numero_chassis:
            return JsonResponse({"erreur": "Le numéro de châssis est obligatoire"}, status=400)

        if Vehicule.objects.filter(numero_chassis=numero_chassis).exists():
            return JsonResponse({"erreur": f"Le châssis '{numero_chassis}' est déjà enregistré"}, status=400)

        try:
            with transaction.atomic():
                pers_prop, _ = Personne.objects.update_or_create(
                    numero_cin=data.get('prop_cin', '').strip(),
                    defaults={
                        'nom': data.get('prop_nom', '').strip().upper(),
                        'prenom': data.get('prop_prenom', '').strip(),
                        'telephone': data.get('prop_telephone', '').strip(),
                    }
                )
                proprietaire, _ = Proprietaire.objects.update_or_create(
                    personne=pers_prop,
                    defaults={
                        'localite_id': data.get('localite_id') or None,
                        'adresse_exacte': data.get('adresse_exacte', '').strip(),
                    }
                )

                if parse_bool(data.get('proprietaire_est_chauffeur', True)):
                    pers_chf = pers_prop
                else:
                    pers_chf, _ = Personne.objects.update_or_create(
                        numero_cin=data.get('chf_cin', '').strip(),
                        defaults={
                            'nom': data.get('chf_nom', '').strip().upper(),
                            'prenom': data.get('chf_prenom', '').strip(),
                            'telephone': data.get('chf_telephone', '').strip(),
                        }
                    )

                photo_fichier = request.FILES.get('photo')
                chauffeur, created = Chauffeur.objects.get_or_create(
                    personne=pers_chf,
                    defaults={
                        'photo': photo_fichier,
                        'numero_permis_a': data.get('numero_permis_a') or None,
                        'numero_certificat_capacite': data.get('numero_certificat_capacite') or None,
                    }
                )
                if not created:
                    if photo_fichier:
                        chauffeur.photo = photo_fichier
                    if data.get('numero_permis_a'):
                        chauffeur.numero_permis_a = data.get('numero_permis_a')
                    if data.get('numero_certificat_capacite'):
                        chauffeur.numero_certificat_capacite = data.get('numero_certificat_capacite')
                    chauffeur.save()

                vehicule = Vehicule(
                    categorie=categorie,
                    numero_chassis=numero_chassis,
                    proprietaire=proprietaire,
                    chauffeur_principal=chauffeur,
                    cahier_charges_general_signe=parse_bool(data.get('cahier_charges_general_signe')),
                )

                if categorie == 'TUK_TUK':
                    vehicule.cahier_charges_particulier_signe = parse_bool(data.get('cahier_charges_particulier_signe'))
                    vehicule.plaque_immatriculation = data.get('plaque_immatriculation') or None
                    vehicule.numero_carte_grise = data.get('numero_carte_grise') or None
                    vehicule.numero_carte_violette = data.get('numero_carte_violette') or None
                    vehicule.attestation_conformite = parse_bool(data.get('attestation_conformite'))
                    vehicule.type_licence = data.get('type_licence') or None
                    vehicule.date_expiration_licence = data.get('date_expiration_licence') or None
                    vehicule.date_expiration_assurance = data.get('date_expiration_assurance') or None
                    vehicule.date_expiration_visite_technique = data.get('date_expiration_visite_technique') or None
                    vehicule.annee_patente = data.get('annee_patente') or None

                elif categorie == 'CYCLO_POUSSE':
                    vehicule.annee_vignette_communale = data.get('annee_vignette_communale') or None
                    vehicule.date_expiration_visite_communale = data.get('date_expiration_visite_communale') or None

                vehicule.save()
                return JsonResponse({
                    "message": "Véhicule enregistré avec succès",
                    "vehicule": formater_vehicule(vehicule, request)
                }, status=201)

        except Exception as e:
            return JsonResponse({"erreur": str(e)}, status=400)

@require_http_methods(["GET"])
def detail_vehicule_api(request, vehicule_id):
    try:
        vehicule = Vehicule.objects.select_related(
            'proprietaire__personne',
            'proprietaire__localite',
            'chauffeur_principal__personne'
        ).get(id=vehicule_id)
        return JsonResponse(formater_vehicule(vehicule, request), status=200)
    except Vehicule.DoesNotExist:
        return JsonResponse({"erreur": "Véhicule introuvable"}, status=404)


@require_http_methods(["GET"])
def localites_api(request):
    localites = list(Localite.objects.values('id', 'arrondissement', 'fokontany'))
    return JsonResponse({"localites": localites}, status=200)
