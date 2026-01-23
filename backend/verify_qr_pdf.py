
import os
import sys
import django
from decimal import Decimal
from datetime import datetime

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from clinic.models import Visit, Pet, Customer, MedicalRecord
from utils.pdf_generator import generate_visit_receipt_pdf

def verify_qr_pdf():
    print("Verifying QR code PDF generation...")
    
    # Get or create dummy data
    customer, _ = Customer.objects.get_or_create(
        phone="+998901234567",
        defaults={'name': 'Test Customer'}
    )
    
    pet, _ = Pet.objects.get_or_create(
        customer=customer,
        name="Rex_Test_QR",
        defaults={'species': 'Dog', 'breed': 'Mix', 'birth_date': datetime(2020, 1, 1).date()}
    )
    
    visit, _ = Visit.objects.get_or_create(
        pet=pet,
        status='COMPLETED',
        defaults={
            'purpose': 'Checkup',
            'total_amount': Decimal('50000.00'),
            'urgency_level': 'LOW'
        }
    )
    
    # Create a medical record to ensure data pulls correctly
    MedicalRecord.objects.create(
        pet=pet,
        diagnosis="Test Diagnosis for QR",
        treatment="Test Treatment for QR",
        date=datetime.now()
    )
    
    try:
        pdf_file = generate_visit_receipt_pdf(visit)
        pdf_size = pdf_file.getbuffer().nbytes
        print(f"PDF generated successfully. Size: {pdf_size} bytes")
        
        if pdf_size > 1000:
            print("SUCCESS: PDF size seems reasonable.")
        else:
            print("WARNING: PDF size is very small, might be empty.")
            
    except Exception as e:
        print(f"FAILED: Error generating PDF: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    verify_qr_pdf()
