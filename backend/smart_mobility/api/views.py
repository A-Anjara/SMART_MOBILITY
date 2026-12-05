from django import forms
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from .models import Chauffeur, Localite, Personne, Proprietaire, Vehicule
import json
import os
import requests
from .mcp_tools import MCP_FUNCTIONS, OPENROUTER_TOOLS
from .ticket_service import generer_ticket_image_base64
from datetime import datetime



@csrf_exempt
@require_http_methods(["GET"])
def vehicules_resume_api(request):
    vehicules = list(
        Vehicule.objects.select_related(
            "proprietaire__personne",
            "proprietaire__localite",
            "chauffeur_principal__personne",
        ).order_by("-date_enregistrement")
    )

    nombre_expires = sum(
        vehicule.statut_global == "EXPIRE"
        for vehicule in vehicules
    )

    liste_vehicules = []
    for vehicule in vehicules:
        owner_person = vehicule.proprietaire.personne
        loc = vehicule.proprietaire.localite
        localite_texte = (
            str(loc)
            if loc
            else vehicule.proprietaire.adresse_exacte
        )

        controle = vehicule.controle_conformite
        est_expire = controle["estBloque"]


        liste_vehicules.append({
            "id": vehicule.pk,
            "type": vehicule.categorie,
            "type_label": vehicule.get_categorie_display(),
            "plate": vehicule.plaque_immatriculation or "—",
            "municipalNumber": vehicule.numero_municipal,
            "chassis": vehicule.numero_chassis,
            "owner": f"{owner_person.prenom} {owner_person.nom}",
            "ownerCin": owner_person.numero_cin,
            "phone": owner_person.telephone,
            "localite": {
                "arrondissement": loc.arrondissement if loc else None,
                "fokontany": loc.fokontany if loc else None,
                "adresse_exacte": vehicule.proprietaire.adresse_exacte or None,
            },
            "arrondissement": loc.arrondissement if loc else "—",
            "fokontany": loc.fokontany if loc else "—",
            "district": localite_texte or "—",
            "sector": localite_texte or "—",
            "status": "Expiré" if est_expire else "En règle",
            "statusKey": "expired" if est_expire else "in-rule",
            "estBloque": est_expire,
            "conformityErrors": controle["erreur"],
    
            "registrationDate": vehicule.date_enregistrement.strftime("%d/%m/%Y"),
            "date_inscription": vehicule.date_enregistrement.strftime("%Y-%m-%d %H:%M:%S"),
            "date_expiration_estimee": (
                vehicule.date_expiration_estimee.strftime("%Y-%m-%d")
                if vehicule.date_expiration_estimee
                else None
            ),
        })

    return JsonResponse({
        "total_vehicules": len(vehicules),
        "total_vehicules_expires": nombre_expires,
        "vehicules": liste_vehicules,
    }, status=200)


class VehiculeInscriptionForm(forms.Form):
    categorie = forms.ChoiceField(choices=Vehicule.CATEGORIE_CHOICES)
    numero_chassis = forms.CharField(max_length=50)
    plaque_immatriculation = forms.CharField(max_length=20, required=False)
    numero_carte_grise = forms.CharField(max_length=50, required=False)
    numero_carte_violette = forms.CharField(max_length=50, required=False)
    type_licence = forms.ChoiceField(
        choices=[("", "---------"), *Vehicule.LICENCE_CHOICES], required=False
    )
    date_expiration_licence = forms.DateField(required=False, input_formats=["%Y-%m-%d"])
    date_expiration_assurance = forms.DateField(required=False, input_formats=["%Y-%m-%d"])
    date_expiration_visite_technique = forms.DateField(required=False, input_formats=["%Y-%m-%d"])
    annee_patente = forms.IntegerField(required=False, min_value=1)
    annee_vignette_communale = forms.IntegerField(required=False, min_value=1)
    date_expiration_visite_communale = forms.DateField(required=False, input_formats=["%Y-%m-%d"])

    proprietaire_nom = forms.CharField(max_length=100)
    proprietaire_prenom = forms.CharField(max_length=100)
    proprietaire_cin = forms.CharField(max_length=20)
    proprietaire_telephone = forms.CharField(max_length=20)
    arrondissement = forms.CharField(max_length=100, required=False)
    localite_id = forms.ModelChoiceField(
        queryset=Localite.objects.filter(),
        required=False,
    )
    adresse_exacte = forms.CharField(max_length=255, required=False)

    conducteur_identique = forms.BooleanField(required=False)
    conducteur_nom = forms.CharField(max_length=100, required=False)
    conducteur_prenom = forms.CharField(max_length=100, required=False)
    conducteur_cin = forms.CharField(max_length=20, required=False)
    conducteur_telephone = forms.CharField(max_length=20, required=False)
    photo_conducteur = forms.ImageField()
    numero_certificat_capacite = forms.CharField(max_length=50)
    numero_permis_a = forms.CharField(max_length=50, required=False)

    cahier_charges_general_signe = forms.ChoiceField(
        choices=[("true", "Oui"), ("false", "Non")]
    )
    cahier_charges_particulier_signe = forms.ChoiceField(
        choices=[("true", "Oui"), ("false", "Non")], required=False
    )
    attestation_conformite = forms.ChoiceField(
        choices=[("true", "Oui"), ("false", "Non")], required=False
    )

    def clean(self):
        cleaned_data = super().clean()
        if not cleaned_data:
            return cleaned_data

        if cleaned_data.get("conducteur_identique"):
            for suffix in ("nom", "prenom", "cin", "telephone"):
                cleaned_data[f"conducteur_{suffix}"] = cleaned_data.get(
                    f"proprietaire_{suffix}", ""
                )
        else:
            for suffix in ("nom", "prenom", "cin", "telephone"):
                field = f"conducteur_{suffix}"
                if not cleaned_data.get(field):
                    self.add_error(field, "Ce champ est obligatoire.")

        category = cleaned_data.get("categorie")
        required_fields = {
            "TUK_TUK": (
                "plaque_immatriculation",
                "numero_carte_grise",
                "type_licence",
                "date_expiration_licence",
                "date_expiration_assurance",
                "date_expiration_visite_technique",
                "annee_patente",
                "numero_permis_a",
                "cahier_charges_particulier_signe",
            ),
            "CYCLO_POUSSE": (
                "annee_vignette_communale",
                "date_expiration_visite_communale",
            ),
        }
        for field in required_fields.get(category, ()):
            if not cleaned_data.get(field):
                self.add_error(field, "Ce champ est obligatoire pour cette catégorie.")

        if category == "TUK_TUK" and cleaned_data.get("type_licence") == "DEFINITIVE":
            for field in ("numero_carte_violette", "attestation_conformite"):
                if not cleaned_data.get(field):
                    self.add_error(field, "Obligatoire pour une licence définitive.")

        arrondissement = cleaned_data.get("arrondissement")
        localite = cleaned_data.get("localite_id")
        
        
        if bool(arrondissement) != bool(localite):
            self.add_error("localite_id", "Renseignez l'arrondissement et le fokontany.")
        elif localite and localite.arrondissement != arrondissement:
            self.add_error("localite_id", "Le fokontany ne correspond pas à l'arrondissement choisi.")

        return cleaned_data


@csrf_exempt
@require_http_methods(["GET"])
def localites_api(request):
    localites = list(
        Localite.objects.filter().order_by("arrondissement", "fokontany", "id").values("id", "arrondissement", "fokontany")
    )
    return JsonResponse({"localites": localites}, status=200)


@csrf_exempt
@require_http_methods(["POST"])
def inscrire_vehicule_api(request):
    
    form = VehiculeInscriptionForm(request.POST, request.FILES)
    
    if not form.is_valid():
        return JsonResponse({"errors": form.errors.get_json_data()}, status=400)

    data = form.cleaned_data
    
    owner_cin = data["proprietaire_cin"]
    driver_cin = data["conducteur_cin"]
    identity_cins = {owner_cin, driver_cin}
    if Personne.objects.filter(numero_cin__in=identity_cins).exists():
        return JsonResponse(
            {"errors": {"cin": [{"message": "Un profil existe déjà avec ce numéro CIN."}]}},
            status=409,
        )
    if not data["conducteur_identique"] and owner_cin == driver_cin:
        return JsonResponse(
            {"errors": {"conducteur_cin": [{"message": "Le CIN du conducteur doit être différent."}]}},
            status=400,
        )
    if Vehicule.objects.filter(numero_chassis=data["numero_chassis"]).exists():
        return JsonResponse(
            {"errors": {"numero_chassis": [{"message": "Ce numéro de châssis est déjà enregistré."}]}},
            status=409,
        )
    plate = data.get("plaque_immatriculation")
    if plate and Vehicule.objects.filter(plaque_immatriculation=plate).exists():
        return JsonResponse(
            {"errors": {"plaque_immatriculation": [{"message": "Cette immatriculation est déjà enregistrée."}]}},
            status=409,
        )

    try:
        with transaction.atomic():
            owner_person = Personne.objects.create(
                nom=data["proprietaire_nom"],
                prenom=data["proprietaire_prenom"],
                numero_cin=owner_cin,
                telephone=data["proprietaire_telephone"],
            )
            if data["conducteur_identique"]:
                driver_person = owner_person
            else:
                driver_person = Personne.objects.create(
                    nom=data["conducteur_nom"],
                    prenom=data["conducteur_prenom"],
                    numero_cin=driver_cin,
                    telephone=data["conducteur_telephone"],
                )

            location = data.get("localite_id")
            owner = Proprietaire.objects.create(
                personne=owner_person,
                localite=location,
                adresse_exacte=data.get("adresse_exacte", ""),
            )
            driver = Chauffeur.objects.create(
                personne=driver_person,
                photo=data["photo_conducteur"],
                numero_permis_a=data.get("numero_permis_a") or None,
                numero_certificat_capacite=data["numero_certificat_capacite"],
            )
            vehicle = Vehicule.objects.create(
                categorie=data["categorie"],
                numero_chassis=data["numero_chassis"],
                proprietaire=owner,
                chauffeur_principal=driver,
                cahier_charges_general_signe=data["cahier_charges_general_signe"] == "true",
                cahier_charges_particulier_signe=data.get("cahier_charges_particulier_signe") == "true",
                plaque_immatriculation=plate or None,
                numero_carte_grise=data.get("numero_carte_grise") or None,
                numero_carte_violette=data.get("numero_carte_violette") or None,
                attestation_conformite=data.get("attestation_conformite") == "true",
                type_licence=data.get("type_licence") or None,
                date_expiration_licence=data.get("date_expiration_licence"),
                date_expiration_assurance=data.get("date_expiration_assurance"),
                date_expiration_visite_technique=data.get("date_expiration_visite_technique"),
                annee_patente=data.get("annee_patente"),
                annee_vignette_communale=data.get("annee_vignette_communale"),
                date_expiration_visite_communale=data.get("date_expiration_visite_communale"),
            )
    except IntegrityError:
        return JsonResponse(
            {"error": "Une donnée unique (CIN, châssis ou immatriculation) a été enregistrée entre-temps."},
            status=409,
        )
    except ValidationError as error:
        return JsonResponse({"error": "; ".join(error.messages)}, status=400)

    status_expired = vehicle.statut_global == "EXPIRE"
    localite = str(owner.localite) if owner.localite_id else owner.adresse_exacte

    ticket_data = generer_ticket_image_base64(vehicle)
    return JsonResponse(
        {
            "vehicle": {
                "id": vehicle.pk,
                "plate": vehicle.plaque_immatriculation or "—",
                "municipalNumber": vehicle.numero_municipal,
                "chassis": vehicle.numero_chassis,
                "type": vehicle.get_categorie_display(),
                "owner": f"{owner_person.prenom} {owner_person.nom}",
                "ownerCin": owner_person.numero_cin,
                "phone": owner_person.telephone,
                "sector": localite or "—",
                "status": "Expiré" if status_expired else "En règle",
                "statusKey": "expired" if status_expired else "in-rule",
                "registrationDate": vehicle.date_enregistrement.strftime("%d/%m/%Y"),
            },
            "conformityErrors": vehicle.controle_conformite["erreur"],
            "ticket": ticket_data,  # <-- Contient ticketImageBase64, qrCodeBase64, qrPayload et publicKey !
        },
        status=201,
    )



@require_http_methods(["GET"])
def ticket_vehicule_api(request, vehicule_id):
    try:
        v = Vehicule.objects.select_related(
            "proprietaire__personne",
            "proprietaire__localite",
            "chauffeur_principal__personne",
        ).get(pk=vehicule_id)
    except Vehicule.DoesNotExist:
        return JsonResponse({"error": "Véhicule introuvable."}, status=404)

    ticket_data = generer_ticket_image_base64(v)
    return JsonResponse(ticket_data, status=200)


def _parse_iso_date(val):
    if not val:
        return None
    try:
        return datetime.strptime(str(val).strip(), "%Y-%m-%d").date()
    except ValueError:
        return None




@csrf_exempt
@require_http_methods(["GET", "PATCH", "PUT"])
def detail_vehicule_api(request, vehicule_id):
    try:
        v = Vehicule.objects.select_related(
            "proprietaire__personne",
            "proprietaire__localite",
            "chauffeur_principal__personne",
        ).get(pk=vehicule_id)
    except Vehicule.DoesNotExist:
        return JsonResponse({"error": "Véhicule introuvable."}, status=404)

    # --- MISE À JOUR / RENOUVELLEMENT ---
    if request.method in ("PATCH", "PUT"):
        try:
            payload = json.loads(request.body.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return JsonResponse({"error": "Format JSON invalide."}, status=400)

        try:
            with transaction.atomic():
                # 1. Identité & Localisation Propriétaire
                owner_person = v.proprietaire.personne
                if "ownerNom" in payload and payload["ownerNom"].strip():
                    owner_person.nom = payload["ownerNom"].strip()
                if "ownerPrenom" in payload and payload["ownerPrenom"].strip():
                    owner_person.prenom = payload["ownerPrenom"].strip()
                if "phone" in payload and payload["phone"].strip():
                    owner_person.telephone = payload["phone"].strip()
                owner_person.save()

                if "localite_id" in payload:
                    loc_id = payload["localite_id"]
                    v.proprietaire.localite = Localite.objects.filter(pk=loc_id).first() if loc_id else None
                if "adresseExacte" in payload:
                    v.proprietaire.adresse_exacte = (payload["adresseExacte"] or "").strip()
                v.proprietaire.save()

                # 2. Chauffeur (Permis A, Certificat de capacité)
                chf = v.chauffeur_principal
                if "permisA" in payload:
                    chf.numero_permis_a = (payload["permisA"] or "").strip() or None
                if "certificatCapacite" in payload:
                    chf.numero_certificat_capacite = (payload["certificatCapacite"] or "").strip() or None
                chf.save()

                # 3. Informations Véhicule & Documents
                if "plate" in payload:
                    plate = (payload["plate"] or "").strip() or None
                    if plate and Vehicule.objects.exclude(pk=v.pk).filter(plaque_immatriculation=plate).exists():
                        return JsonResponse({"error": "Cette plaque d'immatriculation est déjà attribuée."}, status=409)
                    v.plaque_immatriculation = plate

                if "chassis" in payload and payload["chassis"].strip():
                    chassis = payload["chassis"].strip()
                    if Vehicule.objects.exclude(pk=v.pk).filter(numero_chassis=chassis).exists():
                        return JsonResponse({"error": "Ce numéro de châssis existe déjà."}, status=409)
                    v.numero_chassis = chassis

                if "cahierChargesGeneral" in payload:
                    v.cahier_charges_general_signe = bool(payload["cahierChargesGeneral"])
                if "cahierChargesParticulier" in payload:
                    v.cahier_charges_particulier_signe = bool(payload["cahierChargesParticulier"])

                # Spécifique TUK_TUK
                if v.categorie == "TUK_TUK":
                    if "carteGrise" in payload:
                        v.numero_carte_grise = (payload["carteGrise"] or "").strip() or None
                    if "carteViolette" in payload:
                        v.numero_carte_violette = (payload["carteViolette"] or "").strip() or None
                    if "attestationConformite" in payload:
                        v.attestation_conformite = bool(payload["attestationConformite"])
                    if "typeLicence" in payload:
                        v.type_licence = payload["typeLicence"] or None
                    if "dateExpirationLicence" in payload:
                        v.date_expiration_licence = _parse_iso_date(payload["dateExpirationLicence"])
                    if "dateExpirationAssurance" in payload:
                        v.date_expiration_assurance = _parse_iso_date(payload["dateExpirationAssurance"])
                    if "dateExpirationVisite" in payload:
                        v.date_expiration_visite_technique = _parse_iso_date(payload["dateExpirationVisite"])
                    if "anneePatente" in payload:
                        v.annee_patente = int(payload["anneePatente"]) if payload["anneePatente"] else None

                # Spécifique CYCLO_POUSSE
                elif v.categorie == "CYCLO_POUSSE":
                    if "anneeVignette" in payload:
                        v.annee_vignette_communale = int(payload["anneeVignette"]) if payload["anneeVignette"] else None
                    if "dateExpirationVisiteCommunale" in payload:
                        v.date_expiration_visite_communale = _parse_iso_date(payload["dateExpirationVisiteCommunale"])

                # save() recalcule automatiquement date_expiration_estimee et journalise dans HistoriqueConformite
                v.save()
        except IntegrityError:
            return JsonResponse({"error": "Conflit d'unicité lors de la mise à jour."}, status=409)
        except (ValueError, TypeError) as exc:
            return JsonResponse({"error": f"Données invalides : {exc}"}, status=400)

        ticket_data = generer_ticket_image_base64(v)
        controle = v.controle_conformite
        return JsonResponse({
            "message": "Dossier mis à jour avec succès.",
            "status": "Expiré" if controle["estBloque"] else "En règle",
            "statusKey": "expired" if controle["estBloque"] else "in-rule",
            "conformityErrors": controle["erreur"],
            "ticket": ticket_data,
        }, status=200)

    # --- LECTURE DÉTAIL (GET) ---
    controle = v.controle_conformite
    est_expire = controle["estBloque"]
    owner_person = v.proprietaire.personne
    driver_person = v.chauffeur_principal.personne
    localite = str(v.proprietaire.localite) if v.proprietaire.localite_id else v.proprietaire.adresse_exacte

    photo_url = None
    if v.chauffeur_principal.photo:
        photo_url = request.build_absolute_uri(v.chauffeur_principal.photo.url)

    return JsonResponse({
        "id": v.pk,
        "plate": v.plaque_immatriculation or "—",
        "municipalNumber": v.numero_municipal,
        "chassis": v.numero_chassis,
        "qrTokenVehicule": v.qr_token_vehicule,
        "type": v.get_categorie_display(),
        "typeKey": v.categorie,
        "status": "Expiré" if est_expire else "En règle",
        "statusKey": "expired" if est_expire else "in-rule",
        "estBloque": est_expire,
        "conformityErrors": controle["erreur"],
        "registrationDate": v.date_enregistrement.strftime("%d/%m/%Y"),
        "dateExpirationEstimee": v.date_expiration_estimee.strftime("%d/%m/%Y") if v.date_expiration_estimee else "—",
        "owner": f"{owner_person.prenom} {owner_person.nom}",
        "ownerNom": owner_person.nom,
        "ownerPrenom": owner_person.prenom,
        "ownerCin": owner_person.numero_cin,
        "phone": owner_person.telephone,
        "localiteId": v.proprietaire.localite_id,
        "sector": localite or "—",
        "adresseExacte": v.proprietaire.adresse_exacte or "",
        "driver": f"{driver_person.prenom} {driver_person.nom}",
        "driverCin": driver_person.numero_cin,
        "driverPhone": driver_person.telephone,
        "driverPhoto": photo_url,
        "permisA": v.chauffeur_principal.numero_permis_a or "",
        "certificatCapacite": v.chauffeur_principal.numero_certificat_capacite or "",
        "cahierChargesGeneral": v.cahier_charges_general_signe,
        "cahierChargesParticulier": v.cahier_charges_particulier_signe,
        "attestationConformite": v.attestation_conformite,
        "rawDates": {
            "typeLicence": v.type_licence or "",
            "expirationLicence": str(v.date_expiration_licence) if v.date_expiration_licence else "",
            "expirationAssurance": str(v.date_expiration_assurance) if v.date_expiration_assurance else "",
            "expirationVisite": str(v.date_expiration_visite_technique) if v.date_expiration_visite_technique else "",
            "anneePatente": v.annee_patente or "",
            "anneeVignette": v.annee_vignette_communale or "",
            "expirationVisiteCommunale": str(v.date_expiration_visite_communale) if v.date_expiration_visite_communale else "",
        },
        "documents": {
            "carteGrise": v.numero_carte_grise or "—",
            "carteViolette": v.numero_carte_violette or "—",
            "typeLicence": v.get_type_licence_display() if v.type_licence else "—",
            "expirationLicence": v.date_expiration_licence.strftime("%d/%m/%Y") if v.date_expiration_licence else "—",
            "expirationAssurance": v.date_expiration_assurance.strftime("%d/%m/%Y") if v.date_expiration_assurance else "—",
            "expirationVisite": v.date_expiration_visite_technique.strftime("%d/%m/%Y") if v.date_expiration_visite_technique else "—",
            "anneePatente": v.annee_patente or "—",
            "anneeVignette": v.annee_vignette_communale or "—",
            "expirationVisiteCommunale": v.date_expiration_visite_communale.strftime("%d/%m/%Y") if v.date_expiration_visite_communale else "—",
        }
    }, status=200)







@csrf_exempt
@require_http_methods(["POST"])
def chat_kodiaragna_api(request):
    try:
        payload = json.loads(request.body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"error": "Format JSON invalide."}, status=400)

    question = (payload.get("message") or "").strip()
    if not question:
        return JsonResponse({"error": "Le message est vide."}, status=400)

    api_key = os.environ.get("OPENROUTER_API_KEY", "")
    model = os.environ.get("OPENROUTER_MODEL", "google/gemini-2.0-flash-001")

    if not api_key:
        return JsonResponse(
            {"message": "Clé OPENROUTER_API_KEY manquante côté serveur."},
            status=500,
        )

    system_prompt = (
        "Tu es Kodiaragna, l'assistant officiel du projet SMART MOBILITY 501 de la Commune Urbaine de Toamasina (CUT), Madagascar. "
        "Tu aides les agents municipaux et usagers concernant l'enregistrement, le suivi administratif et le contrôle des Tuk-Tuks (Bajaj) "
        "et Cyclo-pousses dans les 5 arrondissements de Toamasina I (Ankirihiry, Morarano, Tanambao V, Ambodimanga, Anjoma). "
        "Utilise toujours les outils disponibles pour vérifier les chiffres réels en base de données avant de répondre. "
        "Réponds en français de manière claire, concise et courtoise."
    )

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": question},
    ]

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "SMART MOBILITY 501 - Kodiaragna",
    }

    model = os.environ.get("OPENROUTER_MODEL", "openrouter/free")

    try:
        use_tools = True
        for _ in range(3):
            body = {
                "model": model,
                "messages": messages,
            }
            if use_tools:
                body["tools"] = OPENROUTER_TOOLS
                body["tool_choice"] = "auto"

            resp = requests.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers=headers,
                json=body,
                timeout=30,
            )
            data = resp.json()

            # Si le modèle gratuit ne supporte pas le tool-calling, on bascule en injection de contexte direct
            if resp.status_code in (400, 404) and use_tools:
                use_tools = False
                stats_globales = MCP_FUNCTIONS["get_statistiques_parc"]()
                messages[0]["content"] += (
                    f"\n\nDonnées actuelles en base PostgreSQL : {json.dumps(stats_globales, ensure_ascii=False)}."
                )
                continue

            if resp.status_code != 200:
                err_msg = data.get("error", {}).get("message", "Erreur OpenRouter")
                return JsonResponse({"message": f"Erreur IA : {err_msg}"}, status=502)

            choice = data["choices"][0]["message"]
            tool_calls = choice.get("tool_calls")

            if not tool_calls:
                return JsonResponse({"message": choice.get("content", "")}, status=200)

            messages.append(choice)
            for tc in tool_calls:
                fn_name = tc["function"]["name"]
                fn_args = json.loads(tc["function"].get("arguments") or "{}")
                fn = MCP_FUNCTIONS.get(fn_name)
                result = fn(**fn_args) if fn else {"error": f"Outil {fn_name} inconnu"}

                messages.append({
                    "role": "tool",
                    "tool_call_id": tc["id"],
                    "content": json.dumps(result, ensure_ascii=False),
                })

        return JsonResponse(
            {"message": "Désolé, je n'ai pas pu finaliser la recherche."},
            status=200,
        )

    except requests.RequestException:
        return JsonResponse(
            {"message": "Impossible de contacter OpenRouter pour le moment."},
            status=502,
        )

