import json
from django.db.models import Q
from .models import HistoriqueConformite, Localite, Vehicule


def get_statistiques_parc() -> dict:
    """Retourne les statistiques globales du parc (total, Tuk-Tuks, Cyclo-pousses, expirés)."""
    vehicules = list(Vehicule.objects.select_related("proprietaire__localite", "chauffeur_principal"))
    total = len(vehicules)
    tuk_tuks = sum(1 for v in vehicules if v.categorie == "TUK_TUK")
    cyclos = sum(1 for v in vehicules if v.categorie == "CYCLO_POUSSE")
    expires = sum(1 for v in vehicules if v.statut_global == "EXPIRE")

    return {
        "total_vehicules": total,
        "tuk_tuks": tuk_tuks,
        "cyclo_pousses": cyclos,
        "vehicules_expires": expires,
        "vehicules_en_regle": total - expires,
    }


def get_stats_par_zone(arrondissement: str = "", fokontany: str = "") -> dict:
    """Retourne le nombre de Tuk-Tuks, Cyclo-pousses et dossiers expirés pour un arrondissement ou un fokontany."""
    qs = Vehicule.objects.select_related("proprietaire__localite", "chauffeur_principal")
    if arrondissement:
        qs = qs.filter(proprietaire__localite__arrondissement__icontains=arrondissement.strip())
    if fokontany:
        qs = qs.filter(proprietaire__localite__fokontany__icontains=fokontany.strip())

    vehicules = list(qs)
    return {
        "filtre_arrondissement": arrondissement or "Tous",
        "filtre_fokontany": fokontany or "Tous",
        "total": len(vehicules),
        "tuk_tuks": sum(1 for v in vehicules if v.categorie == "TUK_TUK"),
        "cyclo_pousses": sum(1 for v in vehicules if v.categorie == "CYCLO_POUSSE"),
        "expires": sum(1 for v in vehicules if v.statut_global == "EXPIRE"),
    }


def rechercher_vehicule(requete: str) -> list:
    """Recherche un véhicule par numéro municipal (TMT-...), plaque, châssis ou nom/CIN du propriétaire/chauffeur."""
    q = requete.strip()
    qs = Vehicule.objects.select_related(
        "proprietaire__personne",
        "proprietaire__localite",
        "chauffeur_principal__personne",
    ).filter(
        Q(numero_municipal__icontains=q)
        | Q(plaque_immatriculation__icontains=q)
        | Q(numero_chassis__icontains=q)
        | Q(proprietaire__personne__nom__icontains=q)
        | Q(proprietaire__personne__prenom__icontains=q)
        | Q(proprietaire__personne__numero_cin__icontains=q)
        | Q(chauffeur_principal__personne__nom__icontains=q)
    )[:5]

    resultats = []
    for v in qs:
        controle = v.controle_conformite
        resultats.append({
            "numero_municipal": v.numero_municipal,
            "categorie": v.get_categorie_display(),
            "plaque": v.plaque_immatriculation or "Aucune",
            "proprietaire": f"{v.proprietaire.personne.prenom} {v.proprietaire.personne.nom}",
            "chauffeur": f"{v.chauffeur_principal.personne.prenom} {v.chauffeur_principal.personne.nom}",
            "localite": str(v.proprietaire.localite) if v.proprietaire.localite else "Non renseignée",
            "statut": v.statut_global,
            "anomalies": controle["erreur"],
            "date_expiration_estimee": str(v.date_expiration_estimee) if v.date_expiration_estimee else None,
        })
    return resultats


def lister_vehicules_expires(limite: int = 10) -> list:
    """Liste les véhicules actuellement expirés ou non conformes avec leurs motifs précis."""
    vehicules = Vehicule.objects.select_related(
        "proprietaire__personne", "proprietaire__localite", "chauffeur_principal"
    )
    expires = [v for v in vehicules if v.statut_global == "EXPIRE"][:limite]
    return [
        {
            "numero_municipal": v.numero_municipal,
            "categorie": v.get_categorie_display(),
            "plaque": v.plaque_immatriculation or "Aucune",
            "localite": str(v.proprietaire.localite) if v.proprietaire.localite else "—",
            "erreurs": v.controle_conformite["erreur"],
        }
        for v in expires
    ]


# Registre des fonctions exécutables
MCP_FUNCTIONS = {
    "get_statistiques_parc": get_statistiques_parc,
    "get_stats_par_zone": get_stats_par_zone,
    "rechercher_vehicule": rechercher_vehicule,
    "lister_vehicules_expires": lister_vehicules_expires,
}

# Définitions au format OpenAI / OpenRouter Tool Calling
OPENROUTER_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "get_statistiques_parc",
            "description": "Récupère les statistiques globales du parc de transport de Toamasina I (total, Tuk-Tuks, Cyclo-pousses, expirés).",
            "parameters": {"type": "object", "properties": {}, "required": []},
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_stats_par_zone",
            "description": "Compte les Tuk-Tuks, Cyclo-pousses et véhicules expirés dans un arrondissement ou un fokontany précis de Toamasina I.",
            "parameters": {
                "type": "object",
                "properties": {
                    "arrondissement": {"type": "string", "description": "Ex: Ankirihiry, Morarano, Tanambao V, Ambodimanga, Anjoma"},
                    "fokontany": {"type": "string", "description": "Nom du fokontany"},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "rechercher_vehicule",
            "description": "Recherche un véhicule précis par numéro municipal (TMT-BJJ-XXXX), plaque d'immatriculation, numéro de châssis, nom ou CIN.",
            "parameters": {
                "type": "object",
                "properties": {
                    "requete": {"type": "string", "description": "Terme de recherche (plaque, TMT-..., nom, CIN)"},
                },
                "required": ["requete"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "lister_vehicules_expires",
            "description": "Liste les véhicules en infraction ou expirés avec les raisons exactes de non-conformité.",
            "parameters": {
                "type": "object",
                "properties": {
                    "limite": {"type": "integer", "description": "Nombre maximum de résultats (défaut 10)"},
                },
            },
        },
    },
]
