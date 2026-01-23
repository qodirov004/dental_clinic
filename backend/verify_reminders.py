
import os
import sys
import django
from datetime import datetime, timedelta

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from clinic.models import Pet, Visit, FollowUp, Customer, VaccineSchedule
from clinic.tasks import check_vaccinations, check_followups
from django.utils import timezone
from unittest.mock import patch

def verify_reminders():
    print("Verifying Auto-Reminders...")
    
    # Setup Data
    customer, _ = Customer.objects.get_or_create(
        phone="+998911234567",
        defaults={'name': 'Reminder Test User', 'telegram_id': '123456789'}
    )
    
    pet, _ = Pet.objects.get_or_create(
        customer=customer,
        name="Rex_Reminder",
        defaults={'species': 'Dog', 'breed': 'Test'}
    )
    
    # 1. Vaccine due in 1 day
    today = timezone.now().date()
    tomorrow = today + timedelta(days=1)
    
    VaccineSchedule.objects.create(
        pet=pet,
        vaccine_name="Test Vaccine",
        last_date=today - timedelta(days=364),
        next_date=tomorrow,
        interval_days=365
    )
    
    # 2. FollowUp due tomorrow
    visit = Visit.objects.create(
        pet=pet,
        status='COMPLETED',
        purpose='Initial Visit'
    )
    
    FollowUp.objects.create(
        visit=visit,
        scheduled_date=tomorrow,
        notified_1d=False
    )
    
    # Mock sending telegram to avoid actual network call or error if no token
    # We want to check if it TRIES to send
    
    print("Running check_vaccinations...")
    with patch('clinic.tasks.send_telegram_message') as mock_send:
        check_vaccinations()
        if mock_send.called:
            print("SUCCESS: check_vaccinations called send_telegram_message")
        else:
            print("FAILED: check_vaccinations did NOT call send_telegram_message")
            
    print("Running check_followups...")
    with patch('clinic.tasks.send_telegram_message') as mock_send:
        check_followups()
        if mock_send.called:
             print("SUCCESS: check_followups called send_telegram_message")
        else:
             print("FAILED: check_followups did NOT call send_telegram_message")

if __name__ == "__main__":
    verify_reminders()
