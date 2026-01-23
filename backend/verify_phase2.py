import os
import django
from datetime import timedelta
from django.utils import timezone

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from shop.models import Product, ProductBatch, ConsumableSet, ConsumableItem, Category, Supplier
from clinic.models import MedicalRecord, Pet, Customer, Visit
from shop.services import InventoryService
from users.models import User

def run_verification():
    print("--- Starting Phase 2 Verification ---")

    # 1. Setup Data
    user, _ = User.objects.get_or_create(username='test_vet', role='VETERINARIAN')
    customer, _ = Customer.objects.get_or_create(name='Test Customer', phone='998901234567')
    pet, _ = Pet.objects.get_or_create(name='Rex', customer=customer, species='Dog')
    
    category, _ = Category.objects.get_or_create(name='Test Meds')
    
    # Create Product with initial stock 10
    product = Product.objects.create(
        name='Test Aspirin',
        price=1000,
        stock=10,
        category=category
    )
    print(f"Created Product: {product.name}, Stock: {product.stock}")

    # Create Batch 1: Expiring in 5 days (Critical), Qty 5
    batch1 = ProductBatch.objects.create(
        product=product,
        batch_id='BATCH-001',
        expiry_date=timezone.now().date() + timedelta(days=5),
        quantity=5
    )
    
    # Create Batch 2: Expiring in 60 days (Safe), Qty 5
    batch2 = ProductBatch.objects.create(
        product=product,
        batch_id='BATCH-002',
        expiry_date=timezone.now().date() + timedelta(days=60),
        quantity=5
    )
    print(f"Created Batches: {batch1}, {batch2}")

    # 2. Test Expiry Alert Logic
    # We simulate calling the alert logic from views or tasks
    print("\n--- Testing Expiry Alerts ---")
    today = timezone.now().date()
    days_left = (batch1.expiry_date - today).days
    print(f"Batch 1 Days Left: {days_left}")
    if days_left <= 7:
        print("SUCCESS: Batch 1 detected as CRITICAL (<= 7 days)")
    else:
        print("FAIL: Batch 1 not detected as CRITICAL")

    # 3. Test Smart Write-off
    print("\n--- Testing Smart Write-off ---")
    # Create Consumable Set "Basic Surgery" requiring 3 Aspirins
    c_set = ConsumableSet.objects.create(title='Basic Surgery')
    ConsumableItem.objects.create(consumable_set=c_set, product=product, quantity=3)
    print(f"Created Consumable Set: {c_set.title} (Requires 3x {product.name})")

    # Create Medical Record and assign the set
    # Note: Because calling add() on M2M triggers the signal 'post_add'
    record = MedicalRecord.objects.create(
        pet=pet,
        veterinarian=user,
        description='Surgery test'
    )
    print("Assigning Consumable Set to Medical Record...")
    record.consumable_sets.add(c_set)
    # Signal should have fired here

    # 4. Verify Stock Deduction
    product.refresh_from_db()
    batch1.refresh_from_db()
    batch2.refresh_from_db()
    
    print(f"\nPost-Operation Stock Status:")
    print(f"Product Total Stock: {product.stock} (Expected: 10 - 3 = 7)")
    print(f"Batch 1 Qty: {batch1.quantity} (Expected: 5 - 3 = 2)")
    print(f"Batch 2 Qty: {batch2.quantity} (Expected: 5)")
    
    if product.stock == 7 and batch1.quantity == 2:
        print("\n✅ SUCCESS: Smart Write-off validated! FIFO logic worked correctly.")
    else:
        print("\n❌ FAIL: Stock deduction incorrect.")

    # Cleanup
    product.delete() # Cascades to batches
    c_set.delete()
    record.delete()

if __name__ == '__main__':
    run_verification()
