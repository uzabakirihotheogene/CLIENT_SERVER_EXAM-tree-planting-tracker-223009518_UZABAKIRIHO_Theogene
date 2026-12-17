from django.contrib import admin
from .models import Campaign, Planting

@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "district")

@admin.register(Planting)
class PlantingAdmin(admin.ModelAdmin):
    list_display = ("id", "species", "location", "district", "photo_url", "verified")
    list_display_links = ("id", "species")