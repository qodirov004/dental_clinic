
import os
import sys
import django
# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

User = get_user_model()

def debug_kpi():
    print("Debugging KPI API...")
    
    # 1. Check User
    try:
        admin = User.objects.get(username='admin')
        print(f"User 'admin' found. ID: {admin.id}")
    except User.DoesNotExist:
        print("ERROR: User 'admin' NOT found!")
        return

    # 2. Check Visits
    from clinic.models import Visit
    visit_count = Visit.objects.filter(veterinarian=admin, status='COMPLETED').count()
    print(f"Found {visit_count} COMPLETED visits for admin.")
    
    if visit_count == 0:
        print("WARNING: No visits found. Populate data first.")
        
    # 3. Test API Endpoint
    client = APIClient()
    client.force_authenticate(user=admin)
    
    url = '/api/clinic/kpi/doctor_stats/?period=month'
    print(f"Testing GET {url}...")
    
    try:
        response = client.get(url)
        print(f"Status Code: {response.status_code}")
        print(f"Response Data: {response.data}")
        
        if response.status_code == 200:
            if response.data.get('total_visits') > 0:
                print("SUCCESS: API is returning data!")
            else:
                print("WARNING: API returned 0 visits despite database records.")
        else:
            print("FAILURE: API returned error.")
            
    except Exception as e:
        print(f"EXCEPTION calling API: {e}")

if __name__ == "__main__":
    debug_kpi()
