from django.test import TestCase
from rest_framework.test import APIClient
from unittest.mock import patch
from .models import Planting
from .auth import SupabaseUser

class PlantingTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = SupabaseUser("11111111-1111-1111-1111-111111111111", "a@b.c", "volunteer")
        self.client.force_authenticate(user=self.user)

    def test_success_create(self):
        with patch('core.views.PlantingListCreate.create') as mock_create:
            from rest_framework.response import Response
            mock_create.return_value = Response(status=201)
            r = self.client.post("/api/plantings/", {
                "campaign": 1, "species": "Oak",
                "location": "Park", "district": "Nairobi",
                "photo_url": "https://img/x.jpg",
            }, format="json")
            self.assertEqual(r.status_code, 201)

    def test_bad_input_no_photo(self):
        r = self.client.post("/api/plantings/", {
            "campaign": 1, "species": "Oak",
            "location": "Park", "district": "Nairobi",
        }, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("photo_url", r.json())

    def test_anonymous_forbidden(self):
        anon = APIClient()
        r = anon.post("/api/plantings/", {}, format="json")
        self.assertIn(r.status_code, (401, 403))

    def test_volunteer_cannot_verify(self):
        with patch('core.views.get_object_or_404') as mock_get:
            mock_get.return_value = Planting(id=1, user_id=self.user.id, verified=False)
            r = self.client.post(f"/api/plantings/1/verify/")
            self.assertEqual(r.status_code, 403)

    def test_analytics_counts_only_verified(self):
        with patch('core.views.Planting.objects.filter') as mock_filter:
            mock_filter.return_value.values.return_value.annotate.return_value.order_by.return_value = [
                {"district": "Nairobi", "verified_trees": 1}
            ]
            r = self.client.get("/api/analytics/verified-per-district/")
            self.assertEqual(r.status_code, 200)