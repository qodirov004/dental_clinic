from django.contrib import admin
from .models import Customer, Pet, MedicalRecord, Visit, VaccineSchedule

@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'created_at')
    search_fields = ('name', 'phone')

@admin.register(Pet)
class PetAdmin(admin.ModelAdmin):
    list_display = ('name', 'species', 'breed', 'customer', 'age', 'gender')
    list_filter = ('species', 'gender')
    search_fields = ('name', 'customer__name')

@admin.register(MedicalRecord)
class MedicalRecordAdmin(admin.ModelAdmin):
    list_display = ('pet', 'record_type', 'date', 'veterinarian')
    list_filter = ('record_type', 'date')
    search_fields = ('pet__name', 'pet__customer__name')

@admin.register(Visit)
class VisitAdmin(admin.ModelAdmin):
    list_display = ('pet', 'purpose', 'status', 'arrived_at')
    list_filter = ('status', 'arrived_at')

@admin.register(VaccineSchedule)
class VaccineScheduleAdmin(admin.ModelAdmin):
    list_display = ('pet', 'vaccine_name', 'next_date', 'last_date')
    list_filter = ('vaccine_name', 'next_date')

