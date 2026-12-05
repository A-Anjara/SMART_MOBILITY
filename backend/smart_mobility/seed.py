import io
import os
import random
import sys
from datetime import date, timedelta
import django

# Permet de lancer directement : python api/seed.py (depuis backend/smart_mobility/)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "smart_mobility.settings")
django.setup()

from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone
from PIL import Image, ImageDraw
from api.models import Chauffeur, Localite, Personne, Proprietaire, Vehicule


NOMS_MALAGASY = [
    ("Rakoto", "Jean-Baptiste"),
    ("Rabe", "Fenoarivo"),
    ("Rasoa", "Mampionona"),
    ("Randria", "Tojo"),
    ("Rasoanirina", "Lalaina"),
    ("Andrianina", "Hery"),
    ("Ravelo", "Tahina"),
    ("Razafy", "Solo"),
    ("Rakotomalala", "Niry"),
    ("Rajaonarison", "Mamy"),
    ("Ramaroson", "Lova"),
    ("Raharison", "Tiana"),
    ("Ratsimba", "Patrick"),
    ("Ravelojaona", "Mirana"),
    ("Ranaivo", "Haja"),
    ("Rakotondrabe", "Vola"),
    ("Razanakoto", "Faly"),
    ("Rabemananjara", "Christian"),
    ("Rasolofo", "Hasina"),
    ("Andriamampionona", "Zo"),
    ("Ravelomanana", "Koto"),
    ("Rakotonirina", "Dina"),
    ("Raharijaona", "Bema"),
    ("Rasoanaivo", "Aina"),
    ("Randrianasolo", "Tovo"),
]

ADRESSES_TOAMASINA = [
    "Lot 14 Parcelle 11/42",
    "Boulevard Joffre, près Bazar-Be",
    "Rue de la Gare, Lot 208",
    "Cité Valpinson, Bloc B",
    "Parcelle 13/21 Ambolomadinika",
    "Près Rond-point Tanambao V",
    "Avenue de l'Indépendance, Lot 45",
    "Quartier Salazamay Nord",
    "Route d'Ivoloina, Km 3",
    "Près Marché Ankirihiry",
]


def generer_photo_chauffeur(initiales: str, couleur_fond: str) -> ContentFile:
    img = Image.new("RGB", (240, 280), couleur_fond)
    draw = ImageDraw.Draw(img)
    draw.ellipse([75, 45, 165, 135], fill="#FFFDF9")
    draw.pieslice([40, 145, 200, 310], start=180, end=360, fill="#FFFDF9")
    draw.text((106, 82), initiales, fill="#334155")

    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=85)
    return ContentFile(
        buf.getvalue(),
        name=f"chf_{initiales.lower()}_{random.randint(100, 999)}.jpg",
    )


def run_seed():
    localites = list(Localite.objects.all())
    if not localites:
        exemples = [
            ("Ankirihiry", "Ankirihiry Nord"),
            ("Morarano", "Morarano"),
            ("Tanambao V", "Tanambao V"),
            ("Ambodimanga", "Ambodimanga"),
            ("Anjoma", "Anjoma"),
        ]
        localites = [
            Localite.objects.create(arrondissement=arr, fokontany=fok)
            for arr, fok in exemples
        ]

    aujourd_hui = date.today()
    annee_courante = aujourd_hui.year
    couleurs_avatar = ["#334155", "#0E7490", "#B45309", "#1E293B", "#0F766E"]
    crees = 0

    for idx, (nom, prenom) in enumerate(NOMS_MALAGASY, start=1):
        cin_prop = f"301011{idx:06d}"
        if Personne.objects.filter(numero_cin=cin_prop).exists():
            continue

        est_tuk_tuk = idx <= 16
        est_expire = idx in (3, 7, 11, 15, 19, 23)
        conducteur_identique = idx % 3 == 0

        with transaction.atomic():
            prop_person = Personne.objects.create(
                nom=nom,
                prenom=prenom,
                numero_cin=cin_prop,
                telephone=f"034 {random.randint(10, 99)} {random.randint(100, 999)} {random.randint(10, 99)}",
            )

            if conducteur_identique:
                chf_person = prop_person
            else:
                chf_nom, chf_prenom = NOMS_MALAGASY[-idx]
                chf_person = Personne.objects.create(
                    nom=f"{chf_nom}son",
                    prenom=chf_prenom,
                    numero_cin=f"301022{idx:06d}",
                    telephone=f"032 {random.randint(10, 99)} {random.randint(100, 999)} {random.randint(10, 99)}",
                )

            loc = random.choice(localites)
            proprietaire = Proprietaire.objects.create(
                personne=prop_person,
                localite=loc,
                adresse_exacte=random.choice(ADRESSES_TOAMASINA),
            )

            initiales = f"{chf_person.nom[0]}{chf_person.prenom[0]}".upper()
            chauffeur = Chauffeur.objects.create(
                personne=chf_person,
                photo=generer_photo_chauffeur(initiales, random.choice(couleurs_avatar)),
                numero_permis_a=f"PRM-501-{2020 + (idx % 5)}-{idx:04d}" if est_tuk_tuk else None,
                numero_certificat_capacite=f"CAP-CUT-{idx:05d}",
            )

            if est_tuk_tuk:
                type_lic = random.choice(["PROVISOIRE_1", "PROVISOIRE_2", "DEFINITIVE"])
                if est_expire:
                    exp_lic = aujourd_hui + timedelta(days=120)
                    exp_ass = aujourd_hui - timedelta(days=15) if idx % 2 == 1 else aujourd_hui + timedelta(days=90)
                    exp_vt = aujourd_hui - timedelta(days=8) if idx % 2 == 0 else aujourd_hui + timedelta(days=60)
                    patente = annee_courante - 1 if idx == 15 else annee_courante
                else:
                    exp_lic = aujourd_hui + timedelta(days=random.randint(60, 300))
                    exp_ass = aujourd_hui + timedelta(days=random.randint(45, 250))
                    exp_vt = aujourd_hui + timedelta(days=random.randint(30, 180))
                    patente = annee_courante

                vehicule = Vehicule.objects.create(
                    categorie="TUK_TUK",
                    numero_chassis=f"MD2A45BZ{idx:08d}",
                    proprietaire=proprietaire,
                    chauffeur_principal=chauffeur,
                    cahier_charges_general_signe=True,
                    cahier_charges_particulier_signe=True,
                    plaque_immatriculation=f"{1000 + idx * 17} TBA",
                    numero_carte_grise=f"CG-TMT-{idx:05d}",
                    numero_carte_violette=f"CV-TMT-{idx:05d}" if type_lic == "DEFINITIVE" else None,
                    attestation_conformite=(type_lic == "DEFINITIVE"),
                    type_licence=type_lic,
                    date_expiration_licence=exp_lic,
                    date_expiration_assurance=exp_ass,
                    date_expiration_visite_technique=exp_vt,
                    annee_patente=patente,
                )
            else:
                if est_expire:
                    vignette = annee_courante - 1 if idx == 19 else annee_courante
                    exp_vc = aujourd_hui - timedelta(days=20)
                else:
                    vignette = annee_courante
                    exp_vc = aujourd_hui + timedelta(days=random.randint(40, 240))

                vehicule = Vehicule.objects.create(
                    categorie="CYCLO_POUSSE",
                    numero_chassis=f"CP-TMT-CH-{idx:06d}",
                    proprietaire=proprietaire,
                    chauffeur_principal=chauffeur,
                    cahier_charges_general_signe=True,
                    annee_vignette_communale=vignette,
                    date_expiration_visite_communale=exp_vc,
                )

            jours_arriere = random.randint(1, 280)
            date_passee = timezone.now() - timedelta(days=jours_arriere)
            Vehicule.objects.filter(pk=vehicule.pk).update(date_enregistrement=date_passee)
            crees += 1

    print(f"OK : {crees} véhicules fictifs insérés pour Toamasina I.")


run_seed()
