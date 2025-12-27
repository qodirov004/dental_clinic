import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from django.contrib.auth import get_user_model
from clinic.models import Customer, Pet, MedicalRecord, Visit, VaccineSchedule
from shop.models import Product, Order, OrderItem
from billing.models import Invoice, Payment

User = get_user_model()

class Command(BaseCommand):
    help = 'Seed database with demo data for Clinic and Shop'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding demo data...')
        
        # 1. Ensure Admin and Shop Manager exist
        admin, _ = User.objects.get_or_create(username='admin', defaults={'role': 'ADMIN', 'is_staff': True, 'is_superuser': True})
        admin.set_password('admin123')
        admin.save()
        
        manager, _ = User.objects.get_or_create(username='manager', defaults={'role': 'SHOP_MANAGER'})
        manager.set_password('manager123')
        manager.save()

        # 2. Seed Customers and Pets
        customers_data = [
            {'name': 'Aliyev Behruz', 'phone': '+998901234567', 'address': 'Tashkent, Chilonzor', 'pets': [
                {'name': 'Laki', 'species': 'it', 'breed': 'Golden Retriever', 'gender': 'MALE'},
                {'name': 'Mimi', 'species': 'mushuk', 'breed': 'Siam', 'gender': 'FEMALE'}
            ]},
            {'name': 'Karimova Malika', 'phone': '+998912345678', 'address': 'Tashkent, Shayxontohur', 'pets': [
                {'name': 'Baron', 'species': 'it', 'breed': 'Nemis ovcharkasi', 'gender': 'MALE'}
            ]},
            {'name': 'Sobirov Jalol', 'phone': '+998934567890', 'address': 'Samarkand, Registon', 'pets': [
                {'name': 'Qoplon', 'species': 'it', 'breed': 'Alabay', 'gender': 'MALE'},
                {'name': 'Oqtoy', 'species': 'it', 'breed': 'Layka', 'gender': 'MALE'}
            ]},
            {'name': 'Usmanova Guli', 'phone': '+998945678901', 'address': 'Bukhara, Eski shahar', 'pets': [
                {'name': 'Panda', 'species': 'mushuk', 'breed': 'Britan', 'gender': 'FEMALE'},
                {'name': 'Kesha', 'species': 'qush', 'breed': 'To\'ti', 'gender': 'MALE'}
            ]},
            {'name': 'Mirzaev Akmal', 'phone': '+998978901234', 'address': 'Tashkent, Yunusobod', 'pets': [
                {'name': 'Sherik', 'species': 'it', 'breed': 'Labrador', 'gender': 'MALE'}
            ]}
        ]

        for c_data in customers_data:
            customer, created = Customer.objects.get_or_create(
                phone=c_data['phone'],
                defaults={'name': c_data['name'], 'address': c_data['address']}
            )
            if created:
                for p_data in c_data['pets']:
                    Pet.objects.create(
                        customer=customer,
                        name=p_data['name'],
                        species=p_data['species'],
                        breed=p_data['breed'],
                        gender=p_data['gender'],
                        birth_date=timezone.now().date() - timedelta(days=random.randint(365, 365*5))
                    )

        # 3. Seed Medical Records and Visits
        all_pets = Pet.objects.all()
        for pet in all_pets:
            # Create a history medical record
            MedicalRecord.objects.create(
                pet=pet,
                veterinarian=admin,
                record_type=random.choice(['DIAGNOSIS', 'VACCINATION', 'TREATMENT']),
                description=f"Standard checkup for {pet.name}. All parameters normal.",
                diagnosis="Healthy",
                treatment="None"
            )
            
            # Create a sample vaccine
            VaccineSchedule.objects.create(
                pet=pet,
                vaccine_name="Rabies",
                last_date=timezone.now().date() - timedelta(days=180),
                next_date=timezone.now().date() + timedelta(days=185),
                veterinarian=admin
            )

        # Create some visits (Queue)
        today_pets = random.sample(list(all_pets), min(len(all_pets), 5))
        for i, pet in enumerate(today_pets):
            status = 'WAITING'
            if i == 0: status = 'IN_PROGRESS'
            if i == 1: status = 'CALLED'
            
            Visit.objects.create(
                pet=pet,
                purpose=random.choice(["Vaksina", "Ko'rik", "Qorin og'rig'i", "Yara bog'lash"]),
                status=status,
                veterinarian=admin
            )

        # 4. Seed Shop Products
        shop_products_data = [
            {'name': 'Royal Canin Adult', 'price': 150000, 'stock': 20, 'category': 'FOOD', 'desc': 'Katta itlar uchun ovqat'},
            {'name': 'Whiskas Meat', 'price': 55000, 'stock': 50, 'category': 'FOOD', 'desc': 'Mushuklar uchun go\'shtli ovqat'},
            {'name': 'Antiseptic Spray', 'price': 25000, 'stock': 15, 'category': 'MEDICINE', 'desc': 'Yaralarni tozalash uchun'},
            {'name': 'Pet Vitamin Mix', 'price': 85000, 'stock': 30, 'category': 'VITAMINS', 'desc': 'Universal vitaminlar majmuasi'},
            {'name': 'Smart Collar', 'price': 120000, 'stock': 10, 'category': 'ACCESSORIES', 'desc': 'Aqlli bo\'yinbog\''},
            {'name': 'Winter Jacket (M)', 'price': 200000, 'stock': 5, 'category': 'CLOTHES', 'desc': 'Itlar uchun qishki kiyim'},
            {'name': 'Shampoo for Cats', 'price': 45000, 'stock': 25, 'category': 'ACCESSORIES', 'desc': 'Gipoallergen shampun'},
            {'name': 'Toy Ball', 'price': 15000, 'stock': 100, 'category': 'ACCESSORIES', 'desc': 'O\'yinchoq koptok'},
            {'name': 'Antibiotic Tabs', 'price': 95000, 'stock': 12, 'category': 'MEDICINE', 'desc': 'Keng spektrli antibiotik'},
            {'name': 'Bird Seed Mix', 'price': 20000, 'stock': 40, 'category': 'FOOD', 'desc': 'To\'ti qushlar uchun yem'},
        ]

        for p_data in shop_products_data:
            Product.objects.update_or_create(
                name=p_data['name'],
                defaults={
                    'price': p_data['price'],
                    'stock': p_data['stock'],
                    'category': p_data['category'],
                    'description': p_data['desc']
                }
            )

        # 5. Seed some Shop Orders
        all_products = list(Product.objects.all())
        all_customers = list(Customer.objects.all())
        
        for _ in range(5):
            customer = random.choice(all_customers)
            order = Order.objects.create(
                customer=customer,
                status=random.choice(['NEW', 'DELIVERED', 'PREPARING']),
                total_price=0
            )
            
            # Add items
            order_total = 0
            items_to_add = random.sample(all_products, random.randint(1, 3))
            for prod in items_to_add:
                qty = random.randint(1, 2)
                item_price = prod.price * qty
                OrderItem.objects.create(
                    order=order,
                    product=prod,
                    quantity=qty,
                    price=prod.price
                )
                order_total += item_price
            
            order.total_price = order_total
            order.save()

        # 6. Seed Invoices and Payments
        for _ in range(3):
            customer = random.choice(all_customers)
            invoice = Invoice.objects.create(
                customer=customer,
                total_amount=random.randint(200000, 1500000),
                status=random.choice(['UNPAID', 'PARTIAL', 'PAID'])
            )
            
            if invoice.status == 'PARTIAL':
                Payment.objects.create(
                    invoice=invoice,
                    amount=invoice.total_amount / 2,
                    method=random.choice(['CASH', 'CARD'])
                )
            elif invoice.status == 'PAID':
                Payment.objects.create(
                    invoice=invoice,
                    amount=invoice.total_amount,
                    method=random.choice(['CASH', 'CARD'])
                )

        self.stdout.write(self.style.SUCCESS('Demo data seeded successfully!'))
