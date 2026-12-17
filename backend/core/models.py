from django.db import models

class Campaign(models.Model):
    name = models.TextField()
    district = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "campaigns"

class Planting(models.Model):
    user_id = models.UUIDField()
    campaign = models.ForeignKey(
        Campaign, on_delete=models.CASCADE, db_column="campaign_id",
        related_name="plantings"
    )
    species = models.TextField()
    location = models.TextField()
    district = models.TextField()
    
    # THIS IS THE CORRECTED LINE
    photo_url = models.TextField() 
    
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "plantings"