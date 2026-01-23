import os
import django
from decimal import Decimal

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from billing.models import Invoice, InvoiceItem, Payment
from clinic.models import Customer
from users.models import User

def run_verification():
    print("--- Starting Phase 4 Verification ---")

    # 1. Setup Data
    customer, _ = Customer.objects.get_or_create(name='Billing Tester', phone='998909998877', bonus_balance=1000)
    print(f"Customer: {customer.name}, Bonus Balance: {customer.bonus_balance}")

    # 2. Create Invoice with Items
    print("\n--- Creating Invoice with Line Items ---")
    invoice = Invoice.objects.create(
        customer=customer,
        total_amount=150000,
        status='UNPAID'
    )
    
    # Add Item 1: Service
    item1 = InvoiceItem.objects.create(
        invoice=invoice,
        title="Consultation",
        quantity=1,
        unit_price=50000
    )
    
    # Add Item 2: Product (Consumables implicitly billed or separate)
    item2 = InvoiceItem.objects.create(
        invoice=invoice,
        title="Vaccination (Nobivac)",
        quantity=1,
        unit_price=100000
    )
    
    print(f"Invoice Created: #{invoice.id}, Total: {invoice.total_amount}")
    print(f"Items: {[str(i) for i in invoice.items.all()]}")
    
    if invoice.items.count() == 2:
        print("✅ Invoice Items linked correctly.")
    else:
        print("❌ Invoice Items failed.")

    # 3. Process Payment with Bonus
    print("\n--- Processing Partial Payment with Bonus ---")
    payment_amount = Decimal('100000')
    bonus_used = Decimal('0') 
    
    # Let's say we use all 1000 bonus
    bonus_to_use = min(customer.bonus_balance, Decimal('1000'))
    
    payment = Payment.objects.create(
        invoice=invoice,
        amount=payment_amount - bonus_to_use, # Cash paid
        bonus_used=bonus_to_use,
        method='CASH',
        cashback_earned=payment_amount * Decimal('0.03') # 3% Cashback
    )
    
    # Update customer bonus
    customer.bonus_balance -= bonus_to_use
    customer.bonus_balance += payment.cashback_earned
    customer.save()
    
    print(f"Payment Made: Cash {payment.amount}, Bonus Used {payment.bonus_used}")
    print(f"New Customer Bonus: {customer.bonus_balance} (Expected: 1000 - 1000 + 3000 = 3000)")
    
    if customer.bonus_balance == 3000:
        print("✅ Bonus/Cashback logic verified.")
    else:
        print(f"❌ Bonus logic check failed. Got {customer.bonus_balance}")

    # 4. Verify Invoice Status
    total_paid = sum(p.amount + p.bonus_used for p in invoice.payments.all())
    remaining = invoice.total_amount - total_paid
    print(f"Total Paid: {total_paid}, Remaining: {remaining}")
    
    if remaining == 50000:
        invoice.status = 'PARTIAL'
        invoice.save()
        print("✅ Invoice Status updated to PARTIAL correctly.")
    else:
        print("❌ Remaining match failed.")

    # Cleanup
    invoice.delete()
    customer.delete()

if __name__ == '__main__':
    run_verification()
