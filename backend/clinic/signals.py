import os
import requests
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db import transaction
from .models import Visit, MedicalRecord

@receiver(post_save, sender=MedicalRecord)
def handle_medical_record_created(sender, instance, created, **kwargs):
    """Notify customer when a new medical record is added"""
    if created and instance.pet.customer.telegram_id:
        msg = f"📜 <b>Tibbiy ma'lumot yangilandi!</b>\n\nSizning <b>{instance.pet.name}</b> ismli hayvoningizning tibbiy tarixiga yangi ma'lumot qo'shildi. Uni botning 'Mening hayvonlarim' bo'limida ko'rishingiz mumkin. 🐾"
        send_telegram_msg(instance.pet.customer.telegram_id, msg)

@receiver(post_save, sender=Visit)
def handle_visit_status_change(sender, instance, created, **kwargs):
    """Notify customer when visit status changes"""
    if not created and hasattr(instance, '_old_status') and instance._old_status != instance.status:
        if instance.status == 'CALLED' and instance.pet.customer.telegram_id:
            msg = f"🔔 <b>Navbatingiz keldi!</b>\n\nShifokor sizni <b>{instance.pet.name}</b> bilan birga xonaga kirishingizni kutmoqda. 😊"
            send_telegram_msg(instance.pet.customer.telegram_id, msg)

def send_telegram_msg(chat_id, text):
    TOKEN = os.getenv("BOT_TOKEN", "8095862986:AAEQZInhYaJjDS17fQ7I0l8XxwoiM3Mtc-0")
    url = f"https://api.telegram.org/bot{TOKEN}/sendMessage"
    try:
         requests.post(url, json={
            "chat_id": chat_id,
            "text": text,
            "parse_mode": "HTML"
        })
    except Exception as e:
        print(f"Error sending msg: {e}")

@receiver(post_save, sender=Visit)
def handle_visit_bonus(sender, instance, **kwargs):
    """Add 5% bonus to customer balance when visit is completed"""
    if instance.status == 'COMPLETED' and instance.pet.customer and not instance.bonus_credited:
        from decimal import Decimal
        # Ensure total_amount is Decimal before multiplication
        total = Decimal(str(instance.total_amount or 0))
        bonus_amount = total * Decimal('0.05')
        if bonus_amount > 0:
            with transaction.atomic():
                customer = instance.pet.customer
                customer.bonus_balance += bonus_amount
                customer.save()
                
                # Update without triggering signal again
                Visit.objects.filter(id=instance.id).update(bonus_credited=True)

from django.db.models.signals import m2m_changed

@receiver(m2m_changed, sender=MedicalRecord.consumable_sets.through)
def handle_consumable_usage(sender, instance, action, pk_set, **kwargs):
    """
    Deduct stock when consumable sets are added to a MedicalRecord.
    Only handles addition ('post_add'). Rollback on removal is complex and out of scope for now.
    """
    if action == 'post_add' and pk_set:
        from shop.services import InventoryService
        for set_id in pk_set:
             InventoryService.deduct_consumables_for_set(set_id)


