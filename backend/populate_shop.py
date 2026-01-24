import os
import django
import requests
from django.core.files.base import ContentFile
import random

# Setup Django Environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from shop.models import Category, Product, Supplier

def populate():
    print("🚀 Boshlanyapti...")

    # 1. Create Suppliers
    supplier, _ = Supplier.objects.get_or_create(
        name="Best Pet Supplies", 
        contact="+998901234567"
    )

    # 2. Create Categories
    categories = {
        "Itlar uchun ozuqa": "dog-food",
        "Mushuklar uchun ozuqa": "cat-food", 
        "O'yinchoqlar": "toys",
        "Vitaminlar": "vitamins"
    }
    
    cat_objs = {}
    for name, slug in categories.items():
        cat, created = Category.objects.get_or_create(name=name)
        cat_objs[slug] = cat
        print(f"✅ Kategoriya: {name}")

    # 3. Products Data
    products_data = [
        {
            "name": "Royal Canin Mini Adult",
            "cat": "dog-food",
            "price": 450000,
            "desc": "Kichik zotli itlar uchun to'laqonli ozuqa. 10 oylikdan 8 yoshgacha.",
            "img": "https://placehold.co/400x400/png?text=Royal+Canin+Dog"
        },
        {
            "name": "Pedigree Dlya Shanks",
            "cat": "dog-food", 
            "price": 32000,
            "desc": "Mol go'shti bilan jele. Barcha zotlar uchun.",
            "img": "https://placehold.co/400x400/png?text=Pedigree+Jelly"
        },
        {
            "name": "Whiskas Tovuq Go'shti",
            "cat": "cat-food",
            "price": 6000,
            "desc": "Mushukchalar uchun jele. 85g.",
            "img": "https://placehold.co/400x400/png?text=Whiskas+Kitten"
        },
        {
            "name": "Felix Sensations",
            "cat": "cat-food",
            "price": 7500,
            "desc": "Jele ichidagi go'sht bo'laklari.",
            "img": "https://placehold.co/400x400/png?text=Felix+Cat"
        },
        {
            "name": "Kauchuk Suyak",
            "cat": "toys",
            "price": 45000,
            "desc": "Itlar tishlashini yaxshilash uchun mustahkam o'yinchoq.",
            "img": "https://placehold.co/400x400/png?text=Dog+Bone+Toy"
        },
        {
            "name": "Sichqoncha",
            "cat": "toys",
            "price": 15000,
            "desc": "Mushuklar uchun yumshoq o'yinchoq.",
            "img": "https://placehold.co/400x400/png?text=Cat+Mouse+Toy"
        },
        {
            "name": "Multivitamin Complex 8in1",
            "cat": "vitamins",
            "price": 120000,
            "desc": "Barcha turdagi hayvonlar uchun umumiy quvvatlovchi vitaminlar.",
            "img": "https://placehold.co/400x400/png?text=Vitamins+8in1"
        }
    ]

    # 4. Create Products
    for p in products_data:
        if Product.objects.filter(name=p["name"]).exists():
            print(f"⚠️ Mavjud: {p['name']}")
            continue

        print(f"📥 Yuklanmoqda: {p['name']}...")
        
        # Download Image
        try:
            response = requests.get(p['img'])
            if response.status_code == 200:
                img_name = f"{p['cat']}_{random.randint(1000,9999)}.png"
                
                product = Product(
                    name=p['name'],
                    category=cat_objs[p['cat']],
                    price=p['price'],
                    description=p['desc'],
                    supplier=supplier,
                    stock=random.randint(10, 100),
                    min_stock=5
                )
                product.image.save(img_name, ContentFile(response.content), save=True)
                print(f"✅ Yaratildi: {p['name']}")
            else:
                print(f"❌ Rasm yuklanmadi: {p['name']}")
        except Exception as e:
            print(f"❌ Xatolik: {e}")

    print("\n🎉 Barchasi yakunlandi!")

if __name__ == "__main__":
    populate()
