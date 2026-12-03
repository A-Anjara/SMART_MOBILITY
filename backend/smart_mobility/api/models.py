import uuid
from datetime import date
from django.db import models


class Localite(models.Model):
    arrondissement = models.CharField(max_length=100)
    fokontany = models.CharField(max_length=100)

    class Meta:
        verbose_name = "Localité"
        verbose_name_plural = "Localités"

    def __str__(self):
        return f"{self.arrondissement} - {self.fokontany}"


class Personne(models.Model):
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    numero_cin = models.CharField(max_length=20, unique=True)
    telephone = models.CharField(max_length=20)
    date_creation = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nom.upper()} {self.prenom} ({self.numero_cin})"


class Proprietaire(models.Model):
    personne = models.OneToOneField(
        Personne, on_delete=models.CASCADE, related_name='profil_proprietaire'
    )
    localite = models.ForeignKey(
        Localite, on_delete=models.SET_NULL, null=True, blank=True
    )
    adresse_exacte = models.CharField(max_length=255, blank=True)

    def __str__(self):
        return f"Propriétaire : {self.personne}"


class Chauffeur(models.Model):
    personne = models.OneToOneField(
        Personne, on_delete=models.CASCADE, related_name='profil_chauffeur'
    )
    photo = models.ImageField(upload_to='chauffeurs/photos/')
    numero_permis_a = models.CharField(
        max_length=50, null=True, blank=True, verbose_name="N° Permis A (Bajaj)"
    )
    numero_certificat_capacite = models.CharField(
        max_length=50, null=True, blank=True, verbose_name="N° Certificat de capacité"
    )
    qr_token_chauffeur = models.CharField(
        max_length=100, unique=True, editable=False
    )

    def save(self, *args, **kwargs):
        if not self.qr_token_chauffeur:
            self.qr_token_chauffeur = f"QR-CHF-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Chauffeur : {self.personne}"


class Vehicule(models.Model):
    CATEGORIE_CHOICES = [
        ('TUK_TUK', 'Tuk-Tuk / Bajaj'),
        ('CYCLO_POUSSE', 'Cyclo-pousse'),
    ]
    LICENCE_CHOICES = [
        ('PROVISOIRE_1', '1ère Licence Provisoire'),
        ('PROVISOIRE_2', '2ème Licence Provisoire'),
        ('DEFINITIVE', 'Licence Définitive'),
    ]

    categorie = models.CharField(max_length=20, choices=CATEGORIE_CHOICES)
    numero_municipal = models.CharField(max_length=30, unique=True, editable=False)
    numero_chassis = models.CharField(max_length=50, unique=True)
    qr_token_vehicule = models.CharField(max_length=100, unique=True, editable=False)

    proprietaire = models.ForeignKey(
        Proprietaire, on_delete=models.PROTECT, related_name='vehicules'
    )
    chauffeur_principal = models.ForeignKey(
        Chauffeur, on_delete=models.PROTECT, related_name='vehicules_conduits'
    )

    # Engagements communaux
    cahier_charges_general_signe = models.BooleanField(default=False)
    cahier_charges_particulier_signe = models.BooleanField(default=False)

    # Spécifique TUK-TUK / BAJAJ
    plaque_immatriculation = models.CharField(max_length=20, unique=True, null=True, blank=True)
    numero_carte_grise = models.CharField(max_length=50, null=True, blank=True)
    numero_carte_violette = models.CharField(max_length=50, null=True, blank=True)
    attestation_conformite = models.BooleanField(default=False)
    type_licence = models.CharField(max_length=20, choices=LICENCE_CHOICES, null=True, blank=True)
    date_expiration_licence = models.DateField(null=True, blank=True)
    date_expiration_assurance = models.DateField(null=True, blank=True)
    date_expiration_visite_technique = models.DateField(null=True, blank=True)
    annee_patente = models.PositiveIntegerField(null=True, blank=True)

    # Spécifique CYCLO-POUSSE
    annee_vignette_communale = models.PositiveIntegerField(null=True, blank=True)
    date_expiration_visite_communale = models.DateField(null=True, blank=True)

    date_enregistrement = models.DateTimeField(auto_now_add=True)
    date_derniere_maj = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.qr_token_vehicule:
            self.qr_token_vehicule = f"QR-VEH-{uuid.uuid4().hex[:10].upper()}"
        if not self.numero_municipal:
            prefix = "TMT-BJJ" if self.categorie == 'TUK_TUK' else "TMT-CP"
            dernier_id = Vehicule.objects.filter(categorie=self.categorie).count() + 1
            self.numero_municipal = f"{prefix}-{dernier_id:04d}"
        super().save(*args, **kwargs)

    @property
    def statut_global(self):
        aujourd_hui = date.today()
        annee_actuelle = aujourd_hui.year

        if self.categorie == 'TUK_TUK':
            if (
                self.cahier_charges_general_signe
                and self.cahier_charges_particulier_signe
                and self.date_expiration_licence and self.date_expiration_licence >= aujourd_hui
                and self.date_expiration_assurance and self.date_expiration_assurance >= aujourd_hui
                and self.date_expiration_visite_technique and self.date_expiration_visite_technique >= aujourd_hui
                and self.annee_patente and self.annee_patente >= annee_actuelle
            ):
                return 'EN_REGLE'
            return 'EXPIRE'

        elif self.categorie == 'CYCLO_POUSSE':
            visite_ok = (
                self.date_expiration_visite_communale is None
                or self.date_expiration_visite_communale >= aujourd_hui
            )
            if (
                self.cahier_charges_general_signe
                and self.annee_vignette_communale and self.annee_vignette_communale >= annee_actuelle
                and visite_ok
            ):
                return 'EN_REGLE'
            return 'EXPIRE'

        return 'EXPIRE'

    def __str__(self):
        return f"{self.numero_municipal} ({self.statut_global})"
