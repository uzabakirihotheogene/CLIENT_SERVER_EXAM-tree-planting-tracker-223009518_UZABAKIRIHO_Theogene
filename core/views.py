from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.shortcuts import get_object_or_404
from django.db.models import Count
from rest_framework.exceptions import ValidationError, PermissionDenied

from .models import Planting, Campaign
from .serializers import PlantingSerializer, CampaignSerializer
from .permissions import IsAdmin, IsVolunteerOrAdmin

class PlantPagination(PageNumberPagination):
    page_size =3

class CampaignList(generics.ListAPIView):
    permission_classes = [IsVolunteerOrAdmin]
    serializer_class = CampaignSerializer
    queryset = Campaign.objects.all().order_by("name")

class PlantingListCreate(generics.ListCreateAPIView):
    permission_classes = [IsVolunteerOrAdmin]
    serializer_class = PlantingSerializer
    pagination_class = PlantPagination

    def get_queryset(self):
        qs = Planting.objects.all().order_by("-created_at")
        if (district := self.request.query_params.get("district")):
            qs = qs.filter(district=district)
        if self.request.query_params.get("verified") == "true":
            qs = qs.filter(verified=True)
        return qs

    def perform_create(self, serializer):
        photo = (self.request.data.get("photo_url") or "").strip()
        if not photo:
            raise ValidationError(
                {"photo_url": "A photo is required to submit a planting."}
            )
        
        # Use the logged-in user's ID, or a fallback for testing
        user_id = getattr(self.request.user, "id", "11111111-1111-1111-1111-111111111111")
        
        serializer.save(user_id=user_id, photo_url=photo, verified=False)

class PlantingDetail(generics.RetrieveDestroyAPIView):
    permission_classes = [IsVolunteerOrAdmin]
    serializer_class = PlantingSerializer
    queryset = Planting.objects.all()

    def perform_destroy(self, instance):
        u = self.request.user
        if u.role != "admin" and str(instance.user_id) != str(u.id):
            raise PermissionDenied("You can only delete your own plantings.")
        instance.delete()

@api_view(["GET"])
@permission_classes([IsVolunteerOrAdmin])
def analytics_verified_per_district(request):
    data = (
        Planting.objects.filter(verified=True)
        .values("district")
        .annotate(verified_trees=Count("id"))
        .order_by("-verified_trees")
    )
    return Response(list(data))

@api_view(["POST"])
@permission_classes([IsAdmin])
def verify_planting(request, pk):
    p = get_object_or_404(Planting, pk=pk)
    p.verified = True
    p.save(update_fields=["verified"])
    return Response(PlantingSerializer(p).data)