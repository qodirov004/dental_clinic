
import os
import sys
import django
from datetime import datetime

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from clinic.models import Pet, MedicalRecord, Prescription, PrescriptionItem, Customer
from utils.pdf_generator import generate_analysis_pdf, generate_prescription_pdf

def verify_reports():
    print("Verifying PDF Reports Generation...")
    
    # 1. Setup Test Data
    customer, _ = Customer.objects.get_or_create(
        phone="+998909998877",
        defaults={'name': 'Report Test User'}
    )
    
    pet, _ = Pet.objects.get_or_create(
        customer=customer,
        name="Mosh_Report",
        defaults={'species': 'Cat', 'breed': 'Persian', 'birth_date': datetime(2021, 5, 20).date()}
    )
    
    # Create Analysis Record
    analysis_record = MedicalRecord.objects.create(
        pet=pet,
        record_type='OTHER', # Analysis logic usually depends on analysis_data presence
        diagnosis="Anemiya",
        description="General Blood Test",
        date=datetime.now(),
        analysis_data={
            "wbc": 18.2,  # High
            "rbc": 4.1,   # Low
            "hgb": 120    # Normal
        }
    )
    
    # Create Prescription Record
    rx_record = MedicalRecord.objects.create(
        pet=pet,
        record_type='TREATMENT',
        diagnosis="Bronxit",
        date=datetime.now()
    )
    
    prescription = Prescription.objects.create(
        medical_record=rx_record,
        notes="Issiq joyda saqlansin. Ko'p suyuqlik ichsin."
    )
    
    PrescriptionItem.objects.create(
        prescription=prescription,
        drug_name="Amoksitsillin",
        dosage="1 tabletka",
        duration_days=5,
        morning=True,
        evening=True
    )
    
    PrescriptionItem.objects.create(
        prescription=prescription,
        drug_name="Vitamin C",
        dosage="2 ml",
        duration_days=7,
        afternoon=True,
        instruction="Ovqatdan keyin"
    )
    
    # 2. Verify Analysis PDF
    try:
        print(f"Generating Analysis PDF for Record #{analysis_record.id}...")
        pdf_io = generate_analysis_pdf(analysis_record)
        size = pdf_io.getbuffer().nbytes
        print(f"SUCCESS: Analysis PDF generated. Size: {size} bytes")
    except Exception as e:
        print(f"FAILED: Analysis PDF error: {e}")
        import traceback
        traceback.print_exc()

    # 3. Verify Prescription PDF
    try:
        print(f"Generating Prescription PDF for Rx #{prescription.id}...")
        pdf_io = generate_prescription_pdf(prescription)
        size = pdf_io.getbuffer().nbytes
        print(f"SUCCESS: Prescription PDF generated. Size: {size} bytes")
    except Exception as e:
        print(f"FAILED: Prescription PDF error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    verify_reports()
