import asyncio
import logging
import sys
import os
import django
from os import getenv

# Setup Django environment
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from aiogram import Bot, Dispatcher, html, F
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.filters import CommandStart
from aiogram.types import Message, ReplyKeyboardMarkup, KeyboardButton, WebAppInfo
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.fsm.storage.memory import MemoryStorage

from clinic.models import Customer, Pet, Visit, VaccineSchedule
from asgiref.sync import sync_to_async
from django.utils import timezone

# Load from env or use placeholder
TOKEN = getenv("BOT_TOKEN", "7488979603:AAHkCgGqXq9XFqaGzGaCgXq9XFqaGzGaCg") 

# States
class BookingState(StatesGroup):
    selecting_pet = State()
    selecting_purpose = State()

class OrderState(StatesGroup):
    waiting_for_location = State()

dp = Dispatcher(storage=MemoryStorage())

# --- Keyboards ---
def main_menu():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="🐾 Mening hayvonlarim"), KeyboardButton(text="💉 Vaksinalar")],
            [KeyboardButton(text="🏥 Qabulga yozilish")],
            [KeyboardButton(text="🛒 Pet Shop", web_app=WebAppInfo(url="https://vettakhirov.vercel.app/shop"))], 
            [KeyboardButton(text="📞 Kontaktlar")]
        ],
        resize_keyboard=True
    )

def guest_menu():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="📝 Ro'yxatdan o'tish")],
            [KeyboardButton(text="🛒 Pet Shop", web_app=WebAppInfo(url="https://vettakhirov.vercel.app/shop"))],
            [KeyboardButton(text="📞 Kontaktlar")]
        ],
        resize_keyboard=True
    )

def contact_keyboard():
    return ReplyKeyboardMarkup(
        keyboard=[[KeyboardButton(text="📱 Telefon raqamni yuborish", request_contact=True)]],
        resize_keyboard=True,
        one_time_keyboard=True
    )

def location_keyboard():
    return ReplyKeyboardMarkup(
        keyboard=[[KeyboardButton(text="📍 Lokatsiyani yuborish", request_location=True)]],
        resize_keyboard=True,
        one_time_keyboard=True
    )

# --- Handlers ---

@dp.message(CommandStart())
async def command_start_handler(message: Message) -> None:
    telegram_id = str(message.from_user.id)
    try:
        # Check if user exists by telegram_id
        customer = await sync_to_async(Customer.objects.get)(telegram_id=telegram_id)
        await message.answer(f"Xush kelibsiz, {customer.name}!", reply_markup=main_menu())
    except Customer.DoesNotExist:
        await message.answer(
            f"Assalomu alaykum! Vettakhirov klinikasining botiga xush kelibsiz.\n\n"
            "Bizning xizmatlardan to'liq foydalanish uchun ro'yxatdan o'tishingiz mumkin.",
            reply_markup=guest_menu()
        )

@dp.message(F.text == "📝 Ro'yxatdan o'tish")
async def register_handler(message: Message):
    await message.answer(
        "Ro'yxatdan o'tish uchun telefon raqamingizni yuboring.",
        reply_markup=contact_keyboard()
    )

@dp.message(F.contact)
async def contact_handler(message: Message):
    phone = message.contact.phone_number
    if not phone.startswith('+'):
        phone = '+' + phone
    
    try:
        customer = await sync_to_async(Customer.objects.get)(phone=phone)
        customer.telegram_id = str(message.from_user.id)
        await sync_to_async(customer.save)()
        await message.answer("✅ Siz muvaffaqiyatli ro'yxatdan o'tdingiz!", reply_markup=main_menu())
    except Customer.DoesNotExist:
        # Create new customer if not exists
        customer = await sync_to_async(Customer.objects.create)(
            name=message.from_user.full_name,
            phone=phone,
            telegram_id=str(message.from_user.id)
        )
        await message.answer("✅ Siz muvaffaqiyatli ro'yxatdan o'tdingiz!", reply_markup=main_menu())

@dp.message(F.content_type == "web_app_data")
async def web_app_data_handler(message: Message, state: FSMContext):
    import json
    try:
        data = json.loads(message.web_app_data.data)
        if data.get('type') == 'order_created':
            order_id = data.get('order_id')
            await state.update_data(order_id=order_id)
            await state.set_state(OrderState.waiting_for_location)
            
            await message.answer(
                f"✅ Buyurtma #{order_id} qabul qilindi!\n\n"
                "Yetkazib berish uchun iltimos lokatsiyangizni yuboring.",
                reply_markup=location_keyboard()
            )
    except Exception as e:
        logging.error(f"Error processing web_app_data: {e}")

@dp.message(F.location, OrderState.waiting_for_location)
async def location_handler(message: Message, state: FSMContext):
    data = await state.get_data()
    order_id = data.get('order_id')
    
    from shop.models import Order, OrderItem
    from users.models import SystemSettings
    
    try:
        order = await sync_to_async(Order.objects.get)(id=order_id)
        order.latitude = message.location.latitude
        order.longitude = message.location.longitude
        await sync_to_async(order.save)()
        
        await message.answer("📍 Lokatsiya qabul qilindi! Tez orada kuryer siz bilan bog'lanadi.", reply_markup=main_menu())
        
        # --- Notify Admin ---
        try:
            admin_setting = await sync_to_async(SystemSettings.objects.get)(key='admin_telegram_id')
            admin_id = admin_setting.value
            
            # Construct message
            items = await sync_to_async(list)(order.items.all())
            items_text = ""
            for item in items:
                # Need to fetch product name efficiently or rely on str
                items_text += f"▫️ {item.quantity} x {item.price} UZS\n"

            msg_text = (
                f"🚨 <b>Yangi Bot Buyurtmasi! #{order.id}</b>\n\n"
                f"👤 <b>Mijoz:</b> {order.client_name}\n"
                f"💰 <b>Jami:</b> {order.total_price} UZS\n"
                f"📦 <b>Mahsulotlar:</b>\n{items_text}\n"
                f"📍 <b>Lokatsiya:</b> Quyida biriktirilgan."
            )
            
            # Send info
            from aiogram import Bot
            bot_token = message.bot.token
            bot = Bot(token=bot_token, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
            
            await bot.send_message(chat_id=admin_id, text=msg_text)
            await bot.send_location(chat_id=admin_id, latitude=order.latitude, longitude=order.longitude)
            await bot.session.close()

        except SystemSettings.DoesNotExist:
            logging.warning("Admin telegram ID not set in settings.")
        except Exception as e:
            logging.error(f"Failed to notify admin: {e}")
        # --------------------

    except Order.DoesNotExist:
        await message.answer("Xatolik: Buyurtma topilmadi.")
    
    await state.clear()

@dp.message(F.text == "🐾 Mening hayvonlarim")
async def my_pets_handler(message: Message):
    telegram_id = str(message.from_user.id)
    try:
        customer = await sync_to_async(Customer.objects.get)(telegram_id=telegram_id)
        pets = await sync_to_async(list)(customer.pets.all())
        
        if not pets:
            await message.answer("Sizda ro'yxatga olingan hayvonlar yo'q.")
        else:
            response = "<b>Sizning hayvonlaringiz:</b>\n\n"
            for pet in pets:
                response += f"🐶 <b>{pet.name}</b> ({pet.species})\nℹ️ Zoti: {pet.breed}\n🎂 Yoshi: {pet.age} yosh\n\n"
            await message.answer(response)
    except Customer.DoesNotExist:
        await message.answer("Iltimos, avval ro'yxatdan o'ting", reply_markup=guest_menu())

@dp.message(F.text == "💉 Vaksinalar")
async def vaccines_handler(message: Message):
    telegram_id = str(message.from_user.id)
    try:
        customer = await sync_to_async(Customer.objects.get)(telegram_id=telegram_id)
        pets = await sync_to_async(list)(customer.pets.all())
        
        if not pets:
            await message.answer("Hayvonlar topilmadi.")
            return

        has_info = False
        for pet in pets:
            vaccines = await sync_to_async(list)(pet.vaccines.all())
            if vaccines:
                has_info = True
                msg = f"<b>{pet.name} uchun vaksinalar:</b>\n"
                for vac in vaccines:
                    msg += f"- {vac.vaccine_name}: {vac.next_date} (Keyingi)\n"
                await message.answer(msg)
        
        if not has_info:
            await message.answer("Hozircha vaksina ma'lumotlari mavjud emas.")
    except Customer.DoesNotExist:
        await message.answer("Iltimos, avval ro'yxatdan o'ting", reply_markup=guest_menu())

# --- Booking System ---
@dp.message(F.text == "🏥 Qabulga yozilish")
async def start_booking(message: Message, state: FSMContext):
    telegram_id = str(message.from_user.id)
    try:
        customer = await sync_to_async(Customer.objects.get)(telegram_id=telegram_id)
        pets = await sync_to_async(list)(customer.pets.all())

        if not pets:
            await message.answer("Qabulga yozilish uchun avval hayvon qo'shishingiz kerak.")
            return

        # Create keyboard with pets
        kb_buttons = [[KeyboardButton(text=pet.name)] for pet in pets]
        kb_buttons.append([KeyboardButton(text="⬅️ Bekor qilish")])
        kb = ReplyKeyboardMarkup(keyboard=kb_buttons, resize_keyboard=True)

        await state.set_state(BookingState.selecting_pet)
        await message.answer("Qaysi hayvon uchun navbat olmoqchisiz?", reply_markup=kb)
    except Customer.DoesNotExist:
        await message.answer("Iltimos, avval ro'yxatdan o'ting", reply_markup=guest_menu())

@dp.message(BookingState.selecting_pet)
async def select_pet(message: Message, state: FSMContext):
    if message.text == "⬅️ Bekor qilish":
        await state.clear()
        await message.answer("Bekor qilindi.", reply_markup=main_menu())
        return

    telegram_id = str(message.from_user.id)
    customer = await sync_to_async(Customer.objects.get)(telegram_id=telegram_id)
    
    try:
        pet = await sync_to_async(Pet.objects.get)(customer=customer, name=message.text)
        await state.update_data(pet_id=pet.id)
        
        # Ask purpose
        purposes = [["Ko'rik", "Emlash"], ["Operatsiya", "Davolash"], ["⬅️ Bekor qilish"]]
        kb = ReplyKeyboardMarkup(keyboard=[[KeyboardButton(text=p) for p in row] for row in purposes], resize_keyboard=True)
        
        await state.set_state(BookingState.selecting_purpose)
        await message.answer("Tashrif maqsadi?", reply_markup=kb)
    except Pet.DoesNotExist:
        await message.answer("Bunday hayvon topilmadi. Qayta tanlang.")

@dp.message(BookingState.selecting_purpose)
async def select_purpose(message: Message, state: FSMContext):
    if message.text == "⬅️ Bekor qilish":
        await state.clear()
        await message.answer("Bekor qilindi.", reply_markup=main_menu())
        return

    data = await state.get_data()
    pet_id = data.get('pet_id')
    purpose = message.text

    # Create visit
    pet = await sync_to_async(Pet.objects.get)(id=pet_id)
    await sync_to_async(Visit.objects.create)(
        pet=pet,
        purpose=purpose,
        status='WAITING'
    )

    await state.clear()
    await message.answer(f"✅ Qabulga yozildingiz!\n\n🐶 {pet.name}\n📝 Maqsad: {purpose}\n\nTez orada siz bilan bog'lanamiz.", reply_markup=main_menu())


@dp.message(F.text == "📞 Kontaktlar")
async def contacts_handler(message: Message):
    await message.answer(
        "📍 <b>Manzil:</b> Toshkent sh., Chilonzor t., 5-mavze\n"
        "📞 <b>Telefon:</b> +998 90 123 45 67\n"
        "🕘 <b>Ish vaqti:</b> 09:00 - 18:00"
    )

async def main() -> None:
    bot = Bot(token=TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    await dp.start_polling(bot)

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, stream=sys.stdout)
    asyncio.run(main())
