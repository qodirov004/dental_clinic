import os
import django
from django.utils import timezone

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from clinic.models import MedicalRecord, Pet, Customer, AnalysisTemplate, Prescription, PrescriptionItem
from users.models import User

def run_verification():
    print("--- Starting Phase 3 Verification ---")

    # 1. Setup Data
    user, _ = User.objects.get_or_create(username='dr_house', role='VETERINARIAN')
    customer, _ = Customer.objects.get_or_create(name='Dr. Wilson', phone='998901112233')
    pet, _ = Pet.objects.get_or_create(name='Vicodin', customer=customer, species='Dog')
    
    # 2. Create Analysis Template
    template, _ = AnalysisTemplate.objects.get_or_create(
        title="Umumiy Qon Tahlili",
        defaults={
            "indicators_schema": [
                {"key": "wbc", "label": "Leykotsitlar", "unit": "10^9/L", "min": 6.0, "max": 17.0},
                {"key": "rbc", "label": "Eritrotsitlar", "unit": "10^12/L", "min": 5.5, "max": 8.5}
            ]
        }
    )
    print(f"Created/Found Template: {template.title}")

    # 3. Create Medical Record with Analysis Data
    record = MedicalRecord.objects.create(
        pet=pet,
        veterinarian=user,
        record_type='DIAGNOSIS',
        description='Detailed analysis',
        analysis_data={
            "template_id": template.id,
            "results": [
                {"key": "wbc", "value": 18.5, "flag": "HIGH"}, # High
                {"key": "rbc", "value": 7.0, "flag": "NORMAL"} # Normal
            ]
        }
    )
    print(f"Created Medical Record: {record} with Analysis Data")

    # 4. Create E-Prescription
    prescription = Prescription.objects.create(
        medical_record=record,
        notes="Qattiq ovqat bermaslik."
    )
    
    # 5. Add Prescription Items (Drugs)
    item1 = PrescriptionItem.objects.create(
        prescription=prescription,
        drug_name="Amoksitsillin",
        dosage="1 tab",
        duration_days=5,
        morning=True,
        evening=True,
        instruction="Ovqatdan keyin"
    )
    print(f"Created Prescription Item: {item1}")

    # 5. Verify Structure
    fetched_record = MedicalRecord.objects.get(id=record.id)
    if hasattr(fetched_record, 'prescription'):
        presc = fetched_record.prescription
        items = presc.items.all()
        print(f"✅ Prescription linked successfully. Items count: {items.count()}")
        print(f"Analysis Data: {fetched_record.analysis_data}")
        
        if items.count() == 1 and items[0].drug_name == "Amoksitsillin":
             print("✅ Phase 3 Verification SUCCESS")
        else:
             print("❌ Phase 3 Verification FAILED: Item mismatch")

    # Cleanup
    record.delete() # Cascades prescription

if __name__ == '__main__':
    run_verification()
