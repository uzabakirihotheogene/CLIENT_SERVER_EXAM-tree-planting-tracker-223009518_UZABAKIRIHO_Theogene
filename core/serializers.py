
from rest_framework import serializers
from .models import Planting, Campaign


# Serializer for the Campaign model
class CampaignSerializer(serializers.ModelSerializer):

    class Meta:
        model = Campaign

        fields = [
            "id",
            "name",
            "district",
            "created_at",
        ]


# Serializer for the Planting model
class PlantingSerializer(serializers.ModelSerializer):

    class Meta:
        model = Planting

        fields = [
            "id",
            "user_id",
            "campaign",
            "species",
            "location",
            "district",
            "photo_url",
            "verified",
            "created_at",
        ]

        # These fields are managed by the backend
        read_only_fields = [
            "id",
            "user_id",
            "verified",
            "created_at",
        ]

    # Check that a photo URL is provided
    def validate_photo_url(self, value):

        if not value or not value.strip():
            raise serializers.ValidationError(
                "A photo is required to submit a planting."
            )

        return value
