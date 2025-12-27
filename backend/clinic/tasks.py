from celery import shared_task
from django.utils import timezone
from .models import VaccineSchedule
from datetime import timedelta
from asgiref.sync import async_to_sync
from aiogram import Bot
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode

# Ideally, import bot instance or init new one. 
# For simplicity, we init a new one here, but better to share configuration.
TOKEN = "YOUR_BOT_TOKEN_HERE" 

@shared_task
def check_vaccinations():
    today = timezone.now().date()
    # Check for vaccines due in 2 days or 1 day
    upcoming_vaccines = VaccineSchedule.objects.filter(
        next_date__in=[today + timedelta(days=1), today + timedelta(days=2)]
    )

    for schedule in upcoming_vaccines:
        pet = schedule.pet
        customer = pet.customer
        if customer.telegram_id:
            message = (
                f"🔔 <b>Eslatma!</b>\n\n"
                f"Hurmatli {customer.name}, sizning {pet.name} nomli hayvoningiz uchun "
                f"<b>{schedule.vaccine_name}</b> vaksinasi muddati yaqinlashmoqda.\n"
                f"Sana: {schedule.next_date}\n\n"
                f"Iltimos, klinikaga tashrif buyuring."
            )
            # Send message via Bot
            # async_to_sync is needed because Celery is sync, aiogram is async
            try:
                async_to_sync(send_telegram_message)(customer.telegram_id, message)
            except Exception as e:
                print(f"Failed to send message to {customer.name}: {e}")

async def send_telegram_message(chat_id, text):
    bot = Bot(token=TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    await bot.send_message(chat_id=chat_id, text=text)
    await bot.session.close()
