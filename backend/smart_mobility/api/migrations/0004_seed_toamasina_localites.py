from django.db import migrations, models


LOCALITES = {
    "Ambodimanga": [
        "Béryl Rose Bazar Kely",
        "Anjoma Ambalabe",
        "Tanambao I",
        "Tanambao II",
        "Cité Procoops",
        "Cité Duplex",
        "Cité Marabout",
        "Cité des Mangues",
        "Cité Douanes",
        "Bazar-Be",
        "Anjoma MPF-Est",
        "Anjoma MPF-Sud",
        "Ampasimazava-Est",
        "Ampasimazava-Ouest",
    ],
    "Anjoma": [
        "Androranga",
        "Tanamborozano-Est",
        "Tanamborozano-Ouest",
        "Cité Canada",
        "Anjoma-1",
        "Dépôt Analakininina",
    ],
    "Ankirihiry": [
        "Mangarivotra Nord",
        "Ankirihiry-Sud",
        "Cité Haras",
        "Andranomadio",
        "Mangarano I",
        "Mangarano II",
        "Ankirihiry Nord",
        "Analakininina",
        "Ampangalana",
        "Analamboanio",
        "Salazamay Nord",
        "Salazamay Sud",
        "Ambohijafy Nord",
        "Ambohijafy Sud",
        "Morafeno",
    ],
    "Morarano": [
        "Morarano I",
        "Morarano II",
        "Morarano III",
        "Morarano IV",
        "Ambolomadinika I",
        "Ambolomadinika II",
        "Ambolomadinika III",
        "Ambolomadinika IV",
        "Ambolomadinika V",
        "Mangarivotra Sud",
        "Ambalakisoa",
        "Tanambao Verrerie",
    ],
    "Tanambao V": [
        "Tanamakoa",
        "Ambolomadinika",
        "Ambolomadinika / Kalapoudrette",
        "Tanambao V",
        "Cité Immobilière",
        "Béryl Rose",
        "Cité Provinciale",
        "Béryl Rouge",
    ],
}


def seed_localites(apps, schema_editor):
    Localite = apps.get_model("api", "Localite")
    Proprietaire = apps.get_model("api", "Proprietaire")
    database = schema_editor.connection.alias

    Localite.objects.using(database).all().update(actif=False)

    legacy_mappings = [
        ("Firaisana Ankirihiry", "Ankirihiry Nord", "Ankirihiry", "Ankirihiry Nord"),
        ("Firaisana Tanambao V", "Tanambao Verrerie", "Morarano", "Tanambao Verrerie"),
    ]
    for old_arrondissement, old_fokontany, new_arrondissement, new_fokontany in legacy_mappings:
        old_localites = Localite.objects.using(database).filter(
            arrondissement=old_arrondissement,
            fokontany=old_fokontany,
        )
        if not old_localites.exists():
            continue
        target, _ = Localite.objects.using(database).get_or_create(
            arrondissement=new_arrondissement,
            fokontany=new_fokontany,
            defaults={"actif": True},
        )
        Localite.objects.using(database).filter(pk=target.pk).update(actif=True)
        old_ids = list(old_localites.values_list("pk", flat=True))
        Proprietaire.objects.using(database).filter(localite_id__in=old_ids).update(
            localite_id=target.pk
        )
        old_localites.delete()

    for arrondissement, fokontany_list in LOCALITES.items():
        for fokontany in fokontany_list:
            localite, _ = Localite.objects.using(database).get_or_create(
                arrondissement=arrondissement,
                fokontany=fokontany,
                defaults={"actif": True},
            )
            if not localite.actif:
                Localite.objects.using(database).filter(pk=localite.pk).update(actif=True)


class Migration(migrations.Migration):

    dependencies = [
        ("api", "0003_remove_vehicule_est_suspendu_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="localite",
            name="actif",
            field=models.BooleanField(default=True),
        ),
        migrations.RunPython(seed_localites, migrations.RunPython.noop),
    ]
