from django.test import TestCase
from django.urls import reverse


class LocalitesApiTests(TestCase):
    def test_api_returns_all_138_official_localites(self):
        response = self.client.get(reverse("localites_api"))

        self.assertEqual(response.status_code, 200)
        localites = response.json()["localites"]
        self.assertEqual(len(localites), 138)
        self.assertTrue(all(localite["code"] for localite in localites))

        counts = {}
        for localite in localites:
            arrondissement = localite["arrondissement"]
            counts[arrondissement] = counts.get(arrondissement, 0) + 1

        self.assertEqual(counts, {
            "Ambodimanga": 19,
            "Anjoma": 21,
            "Ankirihiry": 38,
            "Morarano": 26,
            "Tanambao V": 34,
        })
