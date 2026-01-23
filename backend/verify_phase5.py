import os
import django
from django.utils import timezone
from datetime import timedelta

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from clinic.models import Visit, VisitFeedback, Pet, Customer
from users.models import User
from clinic.kpi_service import KPIService

def run_verification():
    print("--- Starting Phase 5 Verification ---")

    # 1. Setup Data
    doctor, _ = User.objects.get_or_create(username='kpi_doctor', role='VETERINARIAN')
    customer, _ = Customer.objects.get_or_create(name='KPI Tester', phone='998901234599')
    pet, _ = Pet.objects.get_or_create(name='KPI Pet', customer=customer, species='Cat')

    # Create 3 Visits
    # Visit 1: Completed, High Revenue, 5 Star
    v1 = Visit.objects.create(
        pet=pet,
        veterinarian=doctor,
        purpose='Surgery',
        status='COMPLETED',
        total_amount=500000,
        urgency_level='HIGH'
    )
    VisitFeedback.objects.create(visit=v1, rating=5)

    # Visit 2: Completed, Low Revenue, 4 Star
    v2 = Visit.objects.create(
        pet=pet,
        veterinarian=doctor,
        purpose='Checkup',
        status='COMPLETED',
        total_amount=50000,
        urgency_level='LOW',
        arrived_at=timezone.now() - timedelta(days=2) # 2 days ago
    )
    VisitFeedback.objects.create(visit=v2, rating=4)
    
    # Visit 3: Waiting (Should not count in KPI yet)
    v3 = Visit.objects.create(
        pet=pet,
        veterinarian=doctor,
        purpose='Vaccine',
        status='WAITING',
        total_amount=0
    )

    print("Created 3 Visits (2 Completed, 1 Waiting)")

    # 2. Test KPI Service
    stats = KPIService.get_doctor_stats(doctor.id, period='month')
    print(f"\nKPI Stats: {stats}")
    
    expected_revenue = 500000 + 50000
    expected_visits = 2
    expected_rating = 4.5
    
    if stats['total_revenue'] == expected_revenue:
        print(f"✅ Revenue correct: {expected_revenue}")
    else:
        print(f"❌ Revenue mismatch: Got {stats['total_revenue']}, Expected {expected_revenue}")

    if stats['total_visits'] == expected_visits:
         print(f"✅ Visit count correct: {expected_visits}")
    else:
         print(f"❌ Visit count mismatch: Got {stats['total_visits']}")
         
    if stats['avg_rating'] == expected_rating:
          print(f"✅ Avg Rating correct: {expected_rating}")
    else:
          print(f"❌ Rating mismatch: Got {stats['avg_rating']}")

    if stats['critical_cases_handled'] == 1:
        print(f"✅ Critical/High cases correct: 1")
    else:
        print(f"❌ Critical cases mismatch: Got {stats['critical_cases_handled']}")

    # Cleanup
    v1.delete()
    v2.delete()
    v3.delete()

if __name__ == '__main__':
    run_verification()
