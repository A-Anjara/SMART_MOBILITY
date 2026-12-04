import io
from datetime import date, timedelta
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase
from django.urls import reverse
from .models import Localite, Vehicule


def generer_image_test(nom="photo_test.jpg"):
    fichier = io.BytesIO()
    image = Image.new("RGB", (100, 100), color="blue")
    image.save(fichier, "JPEG")
    fichier.seek(0)
    return SimpleUploadedFile(nom, fichier.read(), content_type="image/jpeg")


class SmartMobilityAPITests(TestCase):
    def setUp(self):
        self.client = Client()
        self.localite = Localite.objects.create(
            arrondissement="Ankirihiry",
            fokontany="Ankirihiry Nord",
            code="ANK-01",
            actif=True,
        )

    def test_1_localites_api(self):
        url = reverse("localites_api")
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertGreaterEqual(len(data["localites"]), 1)
        arrondissements = [loc["arrondissement"] for loc in data["localites"]]
        self.assertIn("Ankirihiry", arrondissements)


    def test_2_inscription_tuktuk_en_regle(self):
        url = reverse("inscrire_vehicule_api")
        payload = {
            "categorie": "TUK_TUK",
            "numero_chassis": "MD2A45BZ987654321",
            "plaque_immatriculation": "4512 TBA",
            "numero_carte_grise": "CG-2026-9914",
            "type_licence": "PROVISOIRE_1",
            "date_expiration_licence": (date.today() + timedelta(days=90)).isoformat(),
            "date_expiration_assurance": (date.today() + timedelta(days=180)).isoformat(),
            "date_expiration_visite_technique": (date.today() + timedelta(days=180)).isoformat(),
            "annee_patente": date.today().year,
            "numero_permis_a": "PRM-A-78451",
            "cahier_charges_general_signe": "true",
            "cahier_charges_particulier_signe": "true",
            "proprietaire_nom": "RAKOTO",
            "proprietaire_prenom": "Jean",
            "proprietaire_cin": "301011023489",
            "proprietaire_telephone": "0341234567",
            "conducteur_identique": "on",
            "photo_conducteur": generer_image_test("rakoto.jpg"),
            "numero_certificat_capacite": "CAP-BJJ-2045",
            "arrondissement": "Ankirihiry",
            "localite_id": self.localite.id,
            "adresse_exacte": "Lot 124 Ankirihiry Nord",
        }
        response = self.client.post(url, data=payload)
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(data["vehicle"]["statusKey"], "in-rule")
        self.assertEqual(data["conformityErrors"], [])

    def test_3_inscription_cyclopousse_expire_et_detail(self):
        url_inscription = reverse("inscrire_vehicule_api")
        payload = {
            "categorie": "CYCLO_POUSSE",
            "numero_chassis": "CP-TMT-2025-0099",
            "annee_vignette_communale": date.today().year - 1,  # Vignette expirée
            "date_expiration_visite_communale": (date.today() + timedelta(days=60)).isoformat(),
            "cahier_charges_general_signe": "true",
            "proprietaire_nom": "RABE",
            "proprietaire_prenom": "Paul",
            "proprietaire_cin": "301011099812",
            "proprietaire_telephone": "0329876543",
            "conducteur_identique": "on",
            "photo_conducteur": generer_image_test("rabe.jpg"),
            "numero_certificat_capacite": "CAP-CP-4419",
            "arrondissement": "Ankirihiry",
            "localite_id": self.localite.id,
        }
        res_post = self.client.post(url_inscription, data=payload)
        self.assertEqual(res_post.status_code, 201, res_post.content)
        vehicule_id = res_post.json()["vehicle"]["id"]

        # Vérification du détail et du motif d'expiration
        url_detail = reverse("detail_vehicule_api", args=[vehicule_id])
        res_detail = self.client.get(url_detail)
        self.assertEqual(res_detail.status_code, 200)
        detail = res_detail.json()
        self.assertTrue(detail["estBloque"])
        self.assertIn("La vignette communale annuelle doit être payée", detail["conformityErrors"])

        # Vérification du résumé global et de la localité
        url_resume = reverse("vehicules_resume_api")
        res_resume = self.client.get(url_resume)
        resume = res_resume.json()
        self.assertEqual(resume["total_vehicules"], 1)
        self.assertEqual(resume["total_vehicules_expires"], 1)
        self.assertEqual(resume["vehicules"][0]["localite"]["arrondissement"], "Ankirihiry")
