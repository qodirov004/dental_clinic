from django.db import models
from django.utils import timezone
from django.conf import settings

class Customer(models.Model):
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=20)
    address = models.TextField(blank=True)
    telegram_id = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.phone})"

class Pet(models.Model):
    GENDER_CHOICES = [
        ('MALE', 'Male'),
        ('FEMALE', 'Female'),
        ('UNKNOWN', 'Unknown'),
    ]

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='pets')
    name = models.CharField(max_length=100)
    species = models.CharField(max_length=50)  # Dog, Cat, etc.
    breed = models.CharField(max_length=100, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='UNKNOWN')
    
    @property
    def age(self):
        if self.birth_date:
            today = timezone.now().date()
            return today.year - self.birth_date.year - ((today.month, today.day) < (self.birth_date.month, self.birth_date.day))
        return 0
    
    def __str__(self):
        return f"{self.name} ({self.species})"

class MedicalRecord(models.Model):
    RECORD_TYPE_CHOICES = [
        ('DIAGNOSIS', 'Diagnosis'),
        ('TREATMENT', 'Treatment'),
        ('SURGERY', 'Surgery'),
        ('VACCINATION', 'Vaccination'),
        ('OTHER', 'Other'),
    ]

    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='medical_records')
    veterinarian = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    record_type = models.CharField(max_length=20, choices=RECORD_TYPE_CHOICES, default='DIAGNOSIS')
    description = models.TextField()
    diagnosis = models.TextField(blank=True)
    treatment = models.TextField(blank=True)
    date = models.DateTimeField(default=timezone.now)
    follow_up_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.pet.name} - {self.record_type} - {self.date.date()}"

class Visit(models.Model):
    STATUS_CHOICES = [
        ('WAITING', 'Waiting'),
        ('CALLED', 'Called'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='visits')
    veterinarian = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    purpose = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='WAITING')
    arrived_at = models.DateTimeField(auto_now_add=True)
    queue_number = models.IntegerField(null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.queue_number:
            today = timezone.now().date()
            last_visit = Visit.objects.filter(arrived_at__date=today).order_by('-queue_number').first()
            if last_visit and last_visit.queue_number:
                self.queue_number = last_visit.queue_number + 1
            else:
                self.queue_number = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Visit {self.queue_number}: {self.pet.name} - {self.status}"

class FollowUp(models.Model):
    visit = models.OneToOneField(Visit, on_delete=models.CASCADE, related_name='follow_up')
    scheduled_date = models.DateField()
    description = models.TextField(blank=True)
    notified_3d = models.BooleanField(default=False)
    notified_2d = models.BooleanField(default=False)
    notified_1d = models.BooleanField(default=False)
    notified_today = models.BooleanField(default=False)
    is_completed = models.BooleanField(default=False) # True if they show up
    no_show_notified_count = models.IntegerField(default=0) # Up to 3 days

    def __str__(self):
        return f"FollowUp for {self.visit.pet.name} on {self.scheduled_date}"

class VisitFeedback(models.Model):
    visit = models.OneToOneField(Visit, on_delete=models.CASCADE, related_name='feedback')
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Feedback for {self.visit.id}: {self.rating}/5"

class VaccineSchedule(models.Model):
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='vaccines')
    vaccine_name = models.CharField(max_length=100)
    last_date = models.DateField()
    next_date = models.DateField()
    interval_days = models.IntegerField(default=365)
    veterinarian = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.pet.name} - {self.vaccine_name} ({self.next_date})"

