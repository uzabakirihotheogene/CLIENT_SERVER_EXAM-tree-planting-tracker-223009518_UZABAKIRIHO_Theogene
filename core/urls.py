from django.urls import path
from . import views

urlpatterns = [
    path("campaigns/", views.CampaignList.as_view()),
    path("plantings/", views.PlantingListCreate.as_view()),
    path("plantings/<int:pk>/", views.PlantingDetail.as_view()),
    path("plantings/<int:pk>/verify/", views.verify_planting),
    path("analytics/verified-per-district/", views.analytics_verified_per_district),
]