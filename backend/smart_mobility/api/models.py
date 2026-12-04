import uuid
from datetime import date
from django.db import models, transaction


class Localite(models.Model):
    arrondissement = models.CharField(max_length=100)
    fokontany = models.CharField(max_length=100)
    code = models.CharField(max_length=20, blank=True, default="")
    actif = models.BooleanField(default=True)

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

    # Attribut stocké en base : date estimée d'expiration (ou date réelle constatée si expiré)
    date_expiration_estimee = models.DateField(null=True, blank=True)

    @property
    def date_limite_plus_proche(self):
        """
        Retourne la date d'expiration la plus proche parmi tous les documents du véhicule.
        """
        dates = []
        if self.categorie == 'TUK_TUK':
            if self.date_expiration_licence:
                dates.append(self.date_expiration_licence)
            if self.date_expiration_assurance:
                dates.append(self.date_expiration_assurance)
            if self.date_expiration_visite_technique:
                dates.append(self.date_expiration_visite_technique)
            if self.annee_patente:
                dates.append(date(self.annee_patente, 12, 31))
        elif self.categorie == 'CYCLO_POUSSE':
            if self.annee_vignette_communale:
                dates.append(date(self.annee_vignette_communale, 12, 31))
            if self.date_expiration_visite_communale:
                dates.append(self.date_expiration_visite_communale)

        return min(dates) if dates else None

    @property
    def controle_conformite(self):
        """
        Retourne un dictionnaire strict :
        {
            "estBloque": True/False,
            "erreur": ["Liste précise des anomalies..."]
        }
        """
        erreurs = []
        aujourd_hui = date.today()
        annee_actuelle = aujourd_hui.year
        chf = self.chauffeur_principal

        # 1. Contrôle strict de l'identité du Chauffeur
        if not chf.photo:
            erreurs.append("La photo officielle du chauffeur est manquante")
        if not chf.numero_certificat_capacite:
            erreurs.append("Le certificat de capacité du chauffeur est manquant")

        # 2. Contrôle commun
        if not self.cahier_charges_general_signe:
            erreurs.append("Le cahier des charges général doit être signé")

        # 3. Contrôles spécifiques TUK-TUK / BAJAJ
        if self.categorie == 'TUK_TUK':
            if not chf.numero_permis_a:
                erreurs.append("Le permis de conduire catégorie A est obligatoire")
            if not self.plaque_immatriculation:
                erreurs.append("La plaque d'immatriculation doit être renseignée")
            if not self.numero_carte_grise:
                erreurs.append("La carte grise est obligatoire")
            if not self.cahier_charges_particulier_signe:
                erreurs.append("Le cahier des charges particulier doit être signé")

            if not self.type_licence:
                erreurs.append("Aucune licence de mise en circulation n'a été attribuée")
            elif self.type_licence == 'DEFINITIVE':
                if not self.numero_carte_violette:
                    erreurs.append("La carte violette est obligatoire pour une licence définitive")
                if not self.attestation_conformite:
                    erreurs.append("L'attestation de conformité doit être validée")

            if not self.date_expiration_licence or self.date_expiration_licence < aujourd_hui:
                erreurs.append("La licence municipale doit être renouvelée (expirée)")
            if not self.date_expiration_assurance or self.date_expiration_assurance < aujourd_hui:
                erreurs.append("L'assurance transport doit être à jour (expirée)")
            if not self.date_expiration_visite_technique or self.date_expiration_visite_technique < aujourd_hui:
                erreurs.append("La visite technique doit être renouvelée (expirée)")
            if not self.annee_patente or self.annee_patente < annee_actuelle:
                erreurs.append("La patente annuelle doit être payée pour l'année en cours")

        # 4. Contrôles spécifiques CYCLO-POUSSE
        elif self.categorie == 'CYCLO_POUSSE':
            if not self.annee_vignette_communale or self.annee_vignette_communale < annee_actuelle:
                erreurs.append("La vignette communale annuelle doit être payée")
            if not self.date_expiration_visite_communale or self.date_expiration_visite_communale < aujourd_hui:
                erreurs.append("La visite technique communale doit être à jour")

        return {
            "estBloque": len(erreurs) > 0,
            "erreur": erreurs
        }

    @property
    def statut_global(self):
        return 'EXPIRE' if self.controle_conformite["estBloque"] else 'EN_REGLE'

    def save(self, *args, **kwargs):
        if not self.qr_token_vehicule:
            self.qr_token_vehicule = f"QR-VEH-{uuid.uuid4().hex[:10].upper()}"
        if not self.numero_municipal:
            prefix = "TMT-BJJ" if self.categorie == 'TUK_TUK' else "TMT-CP"
            dernier_id = Vehicule.objects.filter(categorie=self.categorie).count() + 1
            self.numero_municipal = f"{prefix}-{dernier_id:04d}"

        statut_actuel = self.statut_global
        prochaine_date = self.date_limite_plus_proche

        with transaction.atomic():
            if statut_actuel == 'EXPIRE':
                self.date_expiration_estimee = prochaine_date or date.today()
                super().save(*args, **kwargs)

                dernier_log = self.historiques_conformite.first()
                if not dernier_log or dernier_log.statut != 'EXPIRE':
                    HistoriqueConformite.objects.create(
                        vehicule=self,
                        statut='EXPIRE',
                        date_reference=self.date_expiration_estimee,
                        erreurs=self.controle_conformite["erreur"]
                    )
            else:
                self.date_expiration_estimee = prochaine_date
                super().save(*args, **kwargs)

                dernier_log = self.historiques_conformite.first()
                if dernier_log and dernier_log.statut == 'EXPIRE':
                    HistoriqueConformite.objects.create(
                        vehicule=self,
                        statut='EN_REGLE',
                        date_reference=self.date_expiration_estimee,
                        erreurs=[]
                    )

    def __str__(self):
        return f"{self.numero_municipal} ({self.statut_global})"


class HistoriqueConformite(models.Model):
    vehicule = models.ForeignKey(
        Vehicule, on_delete=models.CASCADE, related_name='historiques_conformite'
    )
    statut = models.CharField(max_length=20)
    date_reference = models.DateField(null=True, blank=True)
    erreurs = models.JSONField(default=list, blank=True)
    date_transaction = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date_transaction']

    def __str__(self):
        return f"{self.vehicule.numero_municipal} -> {self.statut} ({self.date_reference})"
