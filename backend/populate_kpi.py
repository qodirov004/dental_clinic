
import os
import sys
import django
from datetime import timedelta
import random

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from django.utils import timezone
from clinic.models import Visit, VisitFeedback, Pet, Customer
from billing.models import Invoice, Payment

User = get_user_model()

def populate_kpi():
    print("Populating KPI Data for Admin...")
    
    # Get Admin User
    admin = User.objects.get(username='admin')
    
    # Ensure a customer and pet exist
    customer, _ = Customer.objects.get_or_create(name="KPI Test Customer", phone="+998901234567")
    pet, _ = Pet.objects.get_or_create(name="Rex_KPI", customer=customer, defaults={'species': 'Dog'})
    
    today = timezone.now()
    
    # Create 5 completed visits in the last 30 days
    for i in range(5):
        visit_date = today - timedelta(days=i*2)
        
        visit = Visit.objects.create(
            pet=pet,
            purpose=f"Checkup {i+1}",
            veterinarian=admin,
            status='COMPLETED',
            arrived_at=visit_date,
            urgency_level='HIGH' if i % 2 == 0 else 'NORMAL',
            total_amount=150000
        )
        
        # Add feedback (Rating: 5 or 4)
        try:
             VisitFeedback.objects.create(
                visit=visit,
                rating=5 if i % 2 == 0 else 4,
                comment="Great service!"
            )
        except:
            pass # Maybe already exists if re-run
            
        print(f"Created Visit #{visit.id} for {visit_date.date()}")

    print("KPI Data Population Complete.")

if __name__ == "__main__":
    populate_kpi()
