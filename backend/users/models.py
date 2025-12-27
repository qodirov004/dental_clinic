from django.db import models
from django.contrib.auth.models import AbstractUser

class SystemSettings(models.Model):
    key = models.CharField(max_length=50, unique=True)
    value = models.TextField()
    description = models.CharField(max_length=255, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.key}: {self.value}"

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        VETERINARIAN = "VETERINARIAN", "Veterinarian"
        RECEPTIONIST = "RECEPTIONIST", "Receptionist"
        SHOP_MANAGER = "SHOP_MANAGER", "Shop Manager"

    role = models.CharField(max_length=50, choices=Role.choices, default=Role.ADMIN)

    def __str__(self):
        return f"{self.username} ({self.role})"
