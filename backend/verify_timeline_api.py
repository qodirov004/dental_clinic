
import os
import sys
import django

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIRequestFactory
from clinic.views import PetTimelineView
from clinic.models import Pet, Visit, MedicalRecord

def verify_timeline_api():
    print("Verifying Pet Timeline API...")
    
    # Get the pet we used for QR test
    try:
        pet = Pet.objects.get(name="Rex_Test_QR")
    except Pet.DoesNotExist:
        print("Test pet not found, run verify_qr_pdf.py first or create one.")
        return

    print(f"Testing timeline for pet: {pet.name} (UUID: {pet.timeline_uuid})")
    
    factory = APIRequestFactory()
    request = factory.get(f'/api/clinic/pets/timeline/{pet.timeline_uuid}/')
    view = PetTimelineView.as_view()
    
    response = view(request, timeline_uuid=pet.timeline_uuid)
    
    if response.status_code == 200:
        print("SUCCESS: API returned 200 OK")
        data = response.data
        print(f"Pet Name: {data['pet']['name']}")
        print(f"Number of events: {len(data['events'])}")
        
        for event in data['events']:
            print(f" - {event['date'].strftime('%Y-%m-%d')}: {event['type']} - {event['title']}")
            
    else:
        print(f"FAILED: API returned {response.status_code}")
        print(response.data)

if __name__ == "__main__":
    verify_timeline_api()
