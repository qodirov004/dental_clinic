import asyncio
import logging
import sys
import os
import re
from os import getenv
from datetime import datetime, timedelta

from aiogram import Bot, Dispatcher, html, F
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.filters import CommandStart
from aiogram.types import Message, ReplyKeyboardMarkup, KeyboardButton, WebAppInfo, ReplyKeyboardRemove, InlineKeyboardMarkup, InlineKeyboardButton, CallbackQuery
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.fsm.storage.memory import MemoryStorage
import aiohttp

# Configuration
TOKEN = getenv("BOT_TOKEN", "8095862986:AAEQZInhYaJjDS17fQ7I0l8XxwoiM3Mtc-0")
# Default to localhost for testing. In Production, set BACKEND_URL env var.
BACKEND_URL = getenv("BACKEND_URL", "http://localhost:8000/api") 

# Logging
logging.basicConfig(level=logging.INFO, stream=sys.stdout)

# --- Backend Client ---
class BackendClient:
    def __init__(self, base_url):
        self.base_url = base_url.rstrip('/')
        self.session = None

    async def get_session(self):
        if self.session is None or self.session.closed:
            self.session = aiohttp.ClientSession()
        return self.session

    async def close(self):
        if self.session:
            await self.session.close()

    async def get_system_setting(self, key):
        session = await self.get_session()
        async with session.get(f"{self.base_url}/users/settings/{key}/") as resp:
            if resp.status == 200:
                data = await resp.json()
                return data.get('value')
            return None

    async def get_customer(self, telegram_id=None, phone=None, referral_code=None):
        session = await self.get_session()
        params = {}
        if telegram_id: params['telegram_id'] = telegram_id
        if phone: params['phone'] = phone
        if referral_code: params['referral_code'] = referral_code

        async with session.get(f"{self.base_url}/clinic/customers/", params=params) as resp:
            if resp.status == 200:
                data = await resp.json()
                results = data.get('results', data) # Handle pagination if present
                if results and isinstance(results, list) and len(results) > 0:
                    return results[0]
            return None
            
    async def get_customer_by_id(self, customer_id):
        session = await self.get_session()
        async with session.get(f"{self.base_url}/clinic/customers/{customer_id}/") as resp:
            if resp.status == 200:
                return await resp.json()
            return None

    async def create_customer(self, data):
        session = await self.get_session()
        async with session.post(f"{self.base_url}/clinic/customers/", json=data) as resp:
            if resp.status in [200, 201]:
                return await resp.json()
            logging.error(f"Failed to create customer: {await resp.text()}")
            return None

    async def update_customer(self, id, data):
        session = await self.get_session()
        async with session.patch(f"{self.base_url}/clinic/customers/{id}/", json=data) as resp:
            return resp.status == 200

    async def get_pets(self, customer_id):
        session = await self.get_session()
        # API doesn't have ?customer=ID direct filter on pets? 
        # PetViewSet has filterset_fields = ['species', 'customer']
        async with session.get(f"{self.base_url}/clinic/pets/", params={'customer': customer_id}) as resp:
            if resp.status == 200:
                data = await resp.json()
                return data.get('results', data)
            return []
            
    async def get_pet(self, pet_id):
        session = await self.get_session()
        async with session.get(f"{self.base_url}/clinic/pets/{pet_id}/") as resp:
            if resp.status == 200:
                return await resp.json()
            return None

    async def get_medical_records(self, pet_id):
        session = await self.get_session()
        async with session.get(f"{self.base_url}/clinic/medical-records/", params={'pet': pet_id}) as resp:
            if resp.status == 200:
                data = await resp.json()
                return data.get('results', data)
            return []

    async def create_visit(self, data):
        session = await self.get_session()
        async with session.post(f"{self.base_url}/clinic/visits/", json=data) as resp:
            return resp.status in [200, 201]

    async def get_order(self, order_id):
        session = await self.get_session()
        async with session.get(f"{self.base_url}/shop/orders/{order_id}/") as resp:
            if resp.status == 200:
                return await resp.json()
            return None

    async def update_order(self, order_id, data):
        session = await self.get_session()
        async with session.patch(f"{self.base_url}/shop/orders/{order_id}/", json=data) as resp:
            return resp.status == 200

client = BackendClient(BACKEND_URL)

# States
class BookingState(StatesGroup):
    selecting_pet = State()
    selecting_purpose = State()

class OrderState(StatesGroup):
    waiting_for_phone = State()
    confirm_existing_phone = State()
    waiting_for_manual_phone = State()
    waiting_for_location = State()
    selecting_payment_method = State()
    waiting_for_payment_proof = State()

class RegistrationState(StatesGroup):
    waiting_for_contact = State()

dp = Dispatcher(storage=MemoryStorage())

# --- Keyboards ---
def main_menu(webapp_url=None):
    if not webapp_url:
        webapp_url = "https://google.com" # Fallback
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="🐾 Mening hayvonlarim"), KeyboardButton(text="🛍 Mening buyurtmalarim")],
            [KeyboardButton(text="🏥 Qabulga yozilish"), KeyboardButton(text="💉 Vaksinalar")],
            [KeyboardButton(text="🛒 Pet Shop", web_app=WebAppInfo(url=webapp_url))], 
            [KeyboardButton(text="🔗 Referal"), KeyboardButton(text="📞 Bog'lanish")]
        ],
        resize_keyboard=True
    )

def guest_menu(webapp_url=None):
    if not webapp_url:
        webapp_url = "https://google.com"
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="📝 Ro'yxatdan o'tish")],
            [KeyboardButton(text="🛒 Pet Shop", web_app=WebAppInfo(url=webapp_url))],
            [KeyboardButton(text="📞 Kontaktlar")]
        ],
        resize_keyboard=True
    )

def confirm_phone_keyboard():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="✅ Ha, tasdiqlash")],
            [KeyboardButton(text="📞 Boshqa raqam kiritish")]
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

def payment_method_keyboard():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="💳 Karta orqali"), KeyboardButton(text="💵 Naqd pul")]
        ],
        resize_keyboard=True
    )

# --- Handlers ---

@dp.message(CommandStart())
async def command_start_handler(message: Message, command: CommandStart, state: FSMContext) -> None:
    telegram_id = str(message.from_user.id)
    args = command.args
    
    webapp_url = await client.get_system_setting('webapp_url') or "https://vetakhirovapp.vercel.app"
    
    referrer = None
    if args:
        referrer = await client.get_customer(referral_code=args)

    customer = await client.get_customer(telegram_id=telegram_id)
    
    if customer:
        await message.answer(f"Xush kelibsiz, {customer.get('name')}!", reply_markup=main_menu(webapp_url))
    else:
        if referrer:
            await state.update_data(referrer_id=referrer.get('id'))
            await message.answer(
                f"Assalomu alaykum! Sizni {referrer.get('name')} taklif qildi.\n\n"
                "🎁 Sovg'a (Spin) olish uchun ro'yxatdan o'tishingiz kerak.\n"
                "Iltimos, pastdagi tugmani bosib telefon raqamingizni yuboring.",
                reply_markup=contact_keyboard()
            )
            await state.set_state(RegistrationState.waiting_for_contact)
        else:
            await message.answer(
                f"Assalomu alaykum! Vettakhirov klinikasining botiga xush kelibsiz.\n\n"
                "Bizning xizmatlardan to'liq foydalanish uchun ro'yxatdan o'tishingiz mumkin.",
                reply_markup=guest_menu(webapp_url)
            )

@dp.message(F.text == "📝 Ro'yxatdan o'tish")
async def register_handler(message: Message, state: FSMContext):
    await state.set_state(RegistrationState.waiting_for_contact)
    await message.answer(
        "Ro'yxatdan o'tish uchun telefon raqamingizni yuboring (+998...).",
        reply_markup=contact_keyboard()
    )

@dp.message(F.contact, RegistrationState.waiting_for_contact)
async def registration_contact_handler(message: Message, state: FSMContext):
    phone = message.contact.phone_number
    if not phone.startswith('+'): phone = '+' + phone

    if not re.match(r"^\+998\d{9}$", phone):
        await message.answer("🚫 Faqat O'zbekiston raqamlari (+998...) bilan ro'yxatdan o'tish mumkin.")
        return

    exists = await client.get_customer(phone=phone)
    if exists:
        await message.answer("⚠️ Bu telefon raqami allaqachon ro'yxatdan o'tgan.")
        return

    telegram_id = str(message.from_user.id)
    data = await state.get_data()
    referrer_id = data.get('referrer_id')
    
    # Create Customer
    new_customer = await client.create_customer({
        "name": message.from_user.full_name,
        "phone": phone,
        "telegram_id": telegram_id,
        "referred_by": referrer_id
    })

    if new_customer:
        # Spin Logic (Simplified)
        if referrer_id:
            # Need to get referrer again to update spins
            referrer = await client.get_customer_by_id(referrer_id)
            if referrer:
                current_spins = referrer.get('spins', 0)
                await client.update_customer(referrer_id, {"spins": current_spins + 1})
                if referrer.get('telegram_id'):
                    try:
                         await message.bot.send_message(
                             referrer['telegram_id'],
                             f"🎉 Tabriklaymiz! Do'stingiz {new_customer['name']} ro'yxatdan o'tdi.\n🎁 Sizga 1 ta bepul Spin qo'shildi!"
                         )
                    except Exception: pass

        webapp_url = await client.get_system_setting('webapp_url')
        await message.answer("✅ Siz muvaffaqiyatli ro'yxatdan o'tdingiz!", reply_markup=main_menu(webapp_url))
        await state.clear()
    else:
        await message.answer("Xatolik yuz berdi. Iltimos keyinroq urinib ko'ring.")

# --- Pet Logic ---
@dp.message(F.text == "🐾 Mening hayvonlarim")
async def my_pets_handler(message: Message):
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    
    if not customer:
        webapp_url = await client.get_system_setting('webapp_url')
        await message.answer("Iltimos, avval ro'yxatdan o'ting", reply_markup=guest_menu(webapp_url))
        return

    pets = await client.get_pets(customer['id'])
    if not pets:
        await message.answer("Sizda ro'yxatga olingan hayvonlar yo'q.")
    else:
        for pet in pets:
            response = f"🐶 <b>{pet['name']}</b> ({pet['species']})\nℹ️ Zoti: {pet.get('breed')}\n🎂 Yoshi: {pet.get('age')} yosh\n\n"
            kb = InlineKeyboardMarkup(inline_keyboard=[
                [InlineKeyboardButton(text="📜 Tibbiy tarix", callback_data=f"history_{pet['id']}")]
            ])
            await message.answer(response, reply_markup=kb, parse_mode="HTML")

@dp.callback_query(F.data.startswith("history_"))
async def history_callback(callback: CallbackQuery):
    pet_id = callback.data.split("_")[1]
    pet = await client.get_pet(pet_id)
    records = await client.get_medical_records(pet_id)
    
    if not records:
        await callback.answer("📜 Tibbiy tarix hali bo'sh.", show_alert=True)
        return

    history_text = f"📜 <b>{pet['name']} - Tibbiy tarix:</b>\n\n"
    for r in records[:5]:
        date = r['date'].split('T')[0]
        history_text += f"📅 <b>{date}</b> - {r.get('record_type')}\n📝 {r.get('description')}\n👨‍⚕️ Dr. {r.get('vet_name')}\n\n"
    
    await callback.message.answer(history_text, parse_mode="HTML")
    await callback.answer()

# --- Order Logic (Web App Data) ---
@dp.message(F.content_type == "web_app_data")
async def web_app_data_handler(message: Message, state: FSMContext):
    import json
    try:
        data = json.loads(message.web_app_data.data)
        if data.get('type') == 'order_created':
            order_id = data.get('order_id')
            await state.update_data(order_id=order_id)
            
            order = await client.get_order(order_id)
            if not order:
                await message.answer("❌ Buyurtma topilmadi.")
                return

            # Receipt Generation (Simplified for Text)
            receipt = f"🧾 <b>Buyurtma #{order_id}</b>\n\n"
            receipt += f"💰 Jami: {order['total_price']} UZS\n"
            
            await message.answer(receipt, parse_mode="HTML")

            # Check Phone
            telegram_id = str(message.from_user.id)
            customer = await client.get_customer(telegram_id=telegram_id)
            
            if customer and customer.get('phone'):
                await state.set_state(OrderState.confirm_existing_phone)
                await message.answer(
                    f"Sizning raqamingiz: {customer['phone']}\nAloqa uchun ushbu raqamni ishlataylikmi?",
                    reply_markup=confirm_phone_keyboard()
                )
            else:
                 await state.set_state(OrderState.waiting_for_phone)
                 await message.answer("Aloqa uchun telefon raqam yuboring:", reply_markup=contact_keyboard())

    except Exception as e:
        logging.error(f"WebApp Error: {e}")
        await message.answer("Xatolik yuz berdi.")

@dp.message(OrderState.confirm_existing_phone)
async def confirm_existing_phone_handler(message: Message, state: FSMContext):
    if message.text == "✅ Ha, tasdiqlash":
        await message.answer("✅ Telefon raqam tasdiqlandi!", reply_markup=ReplyKeyboardRemove())
        await state.set_state(OrderState.waiting_for_location)
        await message.answer("📍 Lokatsiyangizni yuboring:", reply_markup=location_keyboard())
    else:
        await state.set_state(OrderState.waiting_for_manual_phone)
        await message.answer("Yangi raqamni yuboring:", reply_markup=contact_keyboard())

@dp.message(F.location, OrderState.waiting_for_location)
async def location_handler(message: Message, state: FSMContext):
    data = await state.get_data()
    order_id = data.get('order_id')
    
    # Update Order with location
    await client.update_order(order_id, {
        "latitude": message.location.latitude,
        "longitude": message.location.longitude
    })
    
    await state.set_state(OrderState.selecting_payment_method)
    await message.answer("To'lov turini tanlang:", reply_markup=payment_method_keyboard())

@dp.message(OrderState.selecting_payment_method)
async def payment_method_handler(message: Message, state: FSMContext):
    data = await state.get_data()
    order_id = data.get('order_id')
    
    if message.text == "💵 Naqd pul":
        await client.update_order(order_id, {"payment_method": "CASH", "status": "new"})
        webapp_url = await client.get_system_setting('webapp_url')
        await message.answer("✅ Buyurtma qabul qilindi!", reply_markup=main_menu(webapp_url))
        await state.clear()
        
        # Notify Admin
        admin_id = await client.get_system_setting('admin_telegram_id')
        if admin_id:
            await message.bot.send_message(admin_id, f"🚨 Yangi Buyurtma #{order_id} (Naqd Pul)")
            
    elif message.text == "💳 Karta orqali":
        await client.update_order(order_id, {"payment_method": "CARD"})
        await message.answer("Karta: 8600 0000 0000 0000. Chekni yuboring.", reply_markup=ReplyKeyboardRemove())
        await state.set_state(OrderState.waiting_for_payment_proof)

@dp.message(OrderState.waiting_for_payment_proof, F.photo)
async def payment_proof_handler(message: Message, state: FSMContext):
    data = await state.get_data()
    order_id = data.get('order_id')
    
    webapp_url = await client.get_system_setting('webapp_url')
    await message.answer("✅ Chek qabul qilindi! Admin tasdiqlashini kuting.", reply_markup=main_menu(webapp_url))
    await state.clear()
    
    admin_id = await client.get_system_setting('admin_telegram_id')
    if admin_id:
        await message.bot.send_photo(admin_id, message.photo[-1].file_id, caption=f"🚨 Buyurtma #{order_id} To'lov Cheki")


async def main() -> None:
    bot = Bot(token=TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
