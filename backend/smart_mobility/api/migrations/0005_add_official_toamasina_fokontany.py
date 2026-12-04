from django.db import migrations, models


LOCALITES = {
    "Anjoma": [
        ("22/11", "Androranga"),
        ("22/12", "Androranga"),
        ("22/13", "Androranga"),
        ("22/21", "Tanamborozano-Est"),
        ("22/22", "Tanamborozano-Est"),
        ("22/23", "Tanamborozano-Est"),
        ("22/31", "Tanamborozano-Ouest"),
        ("22/32", "Tanamborozano-Ouest"),
        ("22/33", "Tanamborozano-Ouest"),
        ("23/11", "Cité Canada"),
        ("23/12", "Cité Canada"),
        ("23/21", "Anjoma-1"),
        ("23/22", "Anjoma-1"),
        ("23/23", "Anjoma-1"),
        ("23/24", "Anjoma-1"),
        ("23/25", "Anjoma-1"),
        ("23/41", "Dépôt Analakininina"),
        ("23/42", "Dépôt Analakininina"),
        ("23/43", "Dépôt Analakininina"),
        ("23/44", "Dépôt Analakininina"),
        ("23/45", "Dépôt Analakininina"),
    ],
    "Tanambao V": [
        ("12/11", "Tanamakoa"),
        ("12/12", "Tanamakoa"),
        ("12/13", "Tanamakoa"),
        ("12/14", "Tanamakoa"),
        ("13/11", "Ambolomadinika"),
        ("13/12", "Ambolomadinika"),
        ("13/21", "Ambolomadinika"),
        ("13/22", "Ambolomadinika"),
        ("13/23-24", "Ambolomadinika"),
        ("13/31", "Ambolomadinika"),
        ("13/32", "Ambolomadinika"),
        ("13/33", "Ambolomadinika"),
        ("13/34", "Ambolomadinika"),
        ("13/35", "Ambolomadinika"),
        ("13/36", "Ambolomadinika"),
        ("13/41-42", "Ambolomadinika"),
        ("13/43", "Ambolomadinika / Kalapoudrette"),
        ("13/44", "Ambolomadinika / Kalapoudrette"),
        ("13/45-46", "Ambolomadinika / Kalapoudrette"),
        ("13/51-52", "Tanambao V"),
        ("13/53-54", "Tanambao V"),
        ("13/61", "Cité Immobilière"),
        ("13/62", "Béryl Rose"),
        ("13/71", "Tanambao V"),
        ("13/72", "Tanambao V"),
        ("13/73", "Tanambao V"),
        ("13/74", "Tanambao V"),
        ("13/75", "Tanambao V"),
        ("13/76", "Cité Provinciale"),
        ("13/81", "Tanambao V"),
        ("13/82-83", "Tanambao V"),
        ("13/91", "Tanambao V"),
        ("13/92", "Béryl Rouge"),
        ("13/93", "Béryl Rouge"),
    ],
    "Morarano": [
        ("21/11", "Morarano I"),
        ("21/12", "Morarano II"),
        ("21/13", "Morarano III"),
        ("21/14", "Morarano IV"),
        ("21/15", "Ambolomadinika I"),
        ("21/21", "Ambolomadinika I"),
        ("21/22", "Ambolomadinika I"),
        ("21/23", "Ambolomadinika II"),
        ("21/24", "Ambolomadinika III"),
        ("21/31", "Ambolomadinika III"),
        ("21/32", "Ambolomadinika IV"),
        ("21/33", "Ambolomadinika IV"),
        ("21/41", "Ambolomadinika V"),
        ("21/42", "Ambolomadinika V"),
        ("21/43", "Ambolomadinika V"),
        ("21/51", "Mangarivotra Sud"),
        ("21/52", "Mangarivotra Sud"),
        ("21/53", "Mangarivotra Sud"),
        ("24/54", "Mangarivotra Sud"),
        ("61/61", "Ambalakisoa"),
        ("61/62", "Ambalakisoa"),
        ("61/63-64", "Ambalakisoa"),
        ("21/71", "Tanambao Verrerie"),
        ("21/72", "Tanambao Verrerie"),
        ("21/73", "Tanambao Verrerie"),
        ("21/74", "Tanambao Verrerie"),
    ],
    "Ambodimanga": [
        ("13/63", "Béryl Rose Bazar Kely"),
        ("13/64", "Béryl Rose Bazar Kely"),
        ("23/31", "Anjoma Ambalabe"),
        ("31/11", "Tanambao II"),
        ("31/12", "Tanambao II"),
        ("31/13", "Tanambao II"),
        ("31/14", "Tanambao II"),
        ("31/21", "Tanambao II"),
        ("31/22", "Tanambao I"),
        ("32/11", "Cité Procoops"),
        ("32/12", "Cité Duplex"),
        ("32/13", "Cité Marabout"),
        ("32/21-22", "Cité des Mangues"),
        ("32/23", "Cité Douanes"),
        ("32/24", "Bazar-Be"),
        ("32/31", "Anjoma MPF-Est"),
        ("32/32", "Anjoma MPF-Sud"),
        ("32/41-42", "Ampasimazava-Est"),
        ("32/43-44", "Ampasimazava-Ouest"),
    ],
    "Ankirihiry": [
        ("11/11", "Mangarivotra Nord"),
        ("11/12", "Mangarivotra Nord"),
        ("11/13", "Mangarivotra Nord"),
        ("11/14", "Mangarivotra Nord"),
        ("11/21", "Ankirihiry-Sud"),
        ("11/22", "Ankirihiry-Sud"),
        ("11/23", "Ankirihiry-Sud"),
        ("11/24", "Ankirihiry-Sud"),
        ("11/21", "Cité Haras"),
        ("11/32", "Cité Haras"),
        ("11/33", "Cité Haras"),
        ("11/41", "Andranomadio"),
        ("11/42", "Andranomadio"),
        ("11/43", "Andranomadio"),
        ("11/44", "Andranomadio"),
        ("11/45", "Andranomadio"),
        ("11/45bis", "Andranomadio"),
        ("11/46", "Mangarano I"),
        ("11/47", "Mangarano II"),
        ("11/51", "Ankirihiry Nord"),
        ("11/52", "Ankirihiry Nord"),
        ("11/53", "Ankirihiry Nord"),
        ("11/54", "Ankirihiry Nord"),
        ("11/55", "Ankirihiry Nord"),
        ("11/56", "Ankirihiry Nord"),
        ("11/57", "Ankirihiry Nord"),
        ("11/58", "Ankirihiry Nord"),
        ("11/59", "Ankirihiry Nord"),
        ("11/61", "Ankirihiry Nord"),
        ("11/62", "Ankirihiry Nord"),
        ("12/21-22", "Analakininina"),
        ("14/11", "Ampangalana"),
        ("14/12", "Analamboanio"),
        ("14/21", "Salazamay Nord"),
        ("14/22", "Salazamay Sud"),
        ("14/31", "Ambohijafy Nord"),
        ("14/32", "Ambohijafy Sud"),
        ("14/33", "Morafeno"),
    ],
}


LEGACY_LOCALITES = {
    "Ambodimanga": [
        "Béryl Rose Bazar Kely", "Anjoma Ambalabe", "Tanambao I", "Tanambao II",
        "Cité Procoops", "Cité Duplex", "Cité Marabout", "Cité des Mangues",
        "Cité Douanes", "Bazar-Be", "Anjoma MPF-Est", "Anjoma MPF-Sud",
        "Ampasimazava-Est", "Ampasimazava-Ouest",
    ],
    "Anjoma": [
        "Androranga", "Tanamborozano-Est", "Tanamborozano-Ouest", "Cité Canada",
        "Anjoma-1", "Dépôt Analakininina",
    ],
    "Ankirihiry": [
        "Mangarivotra Nord", "Ankirihiry-Sud", "Cité Haras", "Andranomadio",
        "Mangarano I", "Mangarano II", "Ankirihiry Nord", "Analakininina",
        "Ampangalana", "Analamboanio", "Salazamay Nord", "Salazamay Sud",
        "Ambohijafy Nord", "Ambohijafy Sud", "Morafeno",
    ],
    "Morarano": [
        "Morarano I", "Morarano II", "Morarano III", "Morarano IV",
        "Ambolomadinika I", "Ambolomadinika II", "Ambolomadinika III",
        "Ambolomadinika IV", "Ambolomadinika V", "Mangarivotra Sud",
        "Ambalakisoa", "Tanambao Verrerie",
    ],
    "Tanambao V": [
        "Tanamakoa", "Ambolomadinika", "Ambolomadinika / Kalapoudrette",
        "Tanambao V", "Cité Immobilière", "Béryl Rose", "Cité Provinciale",
        "Béryl Rouge",
    ],
}


def seed_localites(apps, schema_editor):
    Localite = apps.get_model("api", "Localite")
    database = schema_editor.connection.alias
    Localite.objects.using(database).all().update(actif=False)

    for arrondissement, entries in LOCALITES.items():
        for code, fokontany in entries:
            localite, _ = Localite.objects.using(database).get_or_create(
                arrondissement=arrondissement,
                fokontany=fokontany,
                code=code,
                defaults={"actif": True},
            )
            if not localite.actif:
                Localite.objects.using(database).filter(pk=localite.pk).update(actif=True)


def unseed_localites(apps, schema_editor):
    Localite = apps.get_model("api", "Localite")
    database = schema_editor.connection.alias
    Localite.objects.using(database).filter(code__gt="").update(actif=False)

    for arrondissement, fokontany_list in LEGACY_LOCALITES.items():
        Localite.objects.using(database).filter(
            arrondissement=arrondissement,
            fokontany__in=fokontany_list,
            code="",
        ).update(actif=True)


class Migration(migrations.Migration):

    dependencies = [
        ("api", "0004_seed_toamasina_localites"),
    ]

    operations = [
        migrations.AddField(
            model_name="localite",
            name="code",
            field=models.CharField(blank=True, default="", max_length=20),
        ),
        migrations.RunPython(seed_localites, unseed_localites),
    ]
