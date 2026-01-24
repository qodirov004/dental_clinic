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
# Default to debug localhost, but warn if not set in prod
BACKEND_URL = getenv("BACKEND_URL", "http://localhost:8000/api") 

# Logging
logging.basicConfig(level=logging.INFO, stream=sys.stdout)
logging.info(f"Bot starting with BACKEND_URL: {BACKEND_URL}")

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
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/users/settings/{key}/") as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return data.get('value')
        except Exception: pass
        return None

    async def get_customer(self, telegram_id=None, phone=None, referral_code=None):
        try:
            session = await self.get_session()
            params = {}
            if telegram_id: params['telegram_id'] = telegram_id
            if phone: params['phone'] = phone
            if referral_code: params['referral_code'] = referral_code

            url = f"{self.base_url}/clinic/customers/"
            logging.info(f"GET Request: {url} Params: {params}")
            
            async with session.get(url, params=params) as resp:
                text = await resp.text()
                logging.info(f"GET Response {resp.status}: {text[:200]}")
                
                if resp.status == 200:
                    data = await resp.json()
                    if isinstance(data, list):
                        results = data
                    else:
                        results = data.get('results', [])
                    
                    if results and len(results) > 0:
                        return results[0]
        except Exception as e:
            logging.error(f"API Error get_customer: {e}")
        except Exception as e:
            logging.error(f"API Error get_customer: {e}")
        return None

    async def get_customer_by_id(self, id):
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/clinic/customers/{id}/") as resp:
                if resp.status == 200:
                    return await resp.json()
        except Exception as e:
            logging.error(f"API Error get_customer_by_id: {e}")
        return None

    async def create_customer(self, data):
        try:
            session = await self.get_session()
            url = f"{self.base_url}/clinic/customers/"
            logging.info(f"POST Request: {url} Data: {data}")
            
            async with session.post(url, json=data) as resp:
                text = await resp.text()
                logging.info(f"POST Response {resp.status}: {text[:200]}")
                
                if resp.status in [200, 201]: 
                    return await resp.json()
                
                logging.error(f"Customer create failed: {text}")
                return None
        except Exception as e:
            logging.error(f"API Error create_customer: {e}")
        return None

    async def update_customer(self, id, data):
        try:
            session = await self.get_session()
            async with session.patch(f"{self.base_url}/clinic/customers/{id}/", json=data) as resp:
                return resp.status == 200
        except Exception: return False

    async def get_pets(self, customer_id):
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/clinic/pets/", params={'customer': customer_id}) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return data.get('results', data)
        except Exception: pass
        return []
            
    async def get_pet(self, pet_id):
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/clinic/pets/{pet_id}/") as resp:
                if resp.status == 200: return await resp.json()
        except Exception: pass
        return None

    async def get_medical_records(self, pet_id):
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/clinic/medical-records/", params={'pet': pet_id}) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return data.get('results', data)
        except Exception: pass
        return []

    async def create_visit(self, data):
        try:
            session = await self.get_session()
            async with session.post(f"{self.base_url}/clinic/visits/", json=data) as resp:
                return resp.status in [200, 201]
        except Exception: return False

    async def get_order(self, order_id):
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/shop/orders/{order_id}/") as resp:
                if resp.status == 200:
                    return await resp.json()
        except Exception as e:
            logging.error(f"Error getting order: {e}")
        return None

    async def submit_feedback(self, visit_id, rating):
        try:
            session = await self.get_session()
            data = {"visit": visit_id, "rating": rating}
            async with session.post(f"{self.base_url}/clinic/feedback/", json=data) as resp:
                return resp.status == 201
        except Exception as e:
            logging.error(f"Error submitting feedback: {e}")
            return False
    async def update_order(self, order_id, data):
        try:
            session = await self.get_session()
            async with session.patch(f"{self.base_url}/shop/orders/{order_id}/", json=data) as resp:
                if resp.status == 200: return await resp.json() 
                return resp.status == 200
        except Exception: pass
        return False

    async def get_orders(self, customer_id):
        try:
            session = await self.get_session()
            async with session.get(f"{self.base_url}/shop/orders/", params={'customer': customer_id}) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    return data.get('results', data)
        except Exception: pass
        return []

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

class ChatState(StatesGroup):
    waiting_for_message = State()
    waiting_for_admin_reply = State()

dp = Dispatcher(storage=MemoryStorage())

# --- Keyboards ---
def main_menu(webapp_url=None):
    if not webapp_url:
        webapp_url = "https://vetakhirovapp.vercel.app"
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
        webapp_url = "https://vetakhirovapp.vercel.app"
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
    
    if args:
        # Check if args is a Telegram ID (digits) or legacy referral code
        if args.isdigit():
            referrer = await client.get_customer(telegram_id=args)
        else:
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

        webapp_url = await client.get_system_setting('webapp_url') or "https://vetakhirovapp.vercel.app"
        await message.answer("✅ Siz muvaffaqiyatli ro'yxatdan o'tdingiz!", reply_markup=main_menu(webapp_url))
        await state.clear()
    else:
        # Better error message
        await message.answer(
            f"❌ Ro'yxatdan o'tishda xatolik yuz berdi.\n"
            f"Sababi: Backend bilan bog'lanishda muammo bo'lishi mumkin.\n"
            f"Url: {BACKEND_URL}"
        )

# --- Booking Logic (New) ---
@dp.message(F.text == "🏥 Qabulga yozilish")
async def booking_start_handler(message: Message, state: FSMContext):
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    if not customer:
        await message.answer("Iltimos, avval ro'yxatdan o'ting", reply_markup=guest_menu())
        return

    pets = await client.get_pets(customer['id'])
    if not pets:
        await message.answer("Sizda ro'yxatga olingan hayvonlar yo'q. Qabulga yozilish uchun avval klinikaga tashrif buyuring yoki adminga bog'laning.")
        return

    kb = ReplyKeyboardMarkup(keyboard=[[KeyboardButton(text=p['name'])] for p in pets], resize_keyboard=True)
    await state.set_state(BookingState.selecting_pet)
    await message.answer("Qaysi hayvon uchun qabulga yozilmoqchisiz?", reply_markup=kb)

@dp.message(BookingState.selecting_pet)
async def booking_pet_selected(message: Message, state: FSMContext):
    pet_name = message.text
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    pets = await client.get_pets(customer['id'])
    
    selected_pet = next((p for p in pets if p['name'] == pet_name), None)
    if not selected_pet:
        await message.answer("Bunday hayvon topilmadi. Qaytadan tanlang.")
        return

    await state.update_data(selected_pet_id=selected_pet['id'])
    await state.set_state(BookingState.selecting_purpose)
    
    reasons = [
        [KeyboardButton(text="Ko'rik"), KeyboardButton(text="Emlash")],
        [KeyboardButton(text="Davolash"), KeyboardButton(text="Maslahat")]
    ]
    await message.answer("Tashrif maqsadi nima?", reply_markup=ReplyKeyboardMarkup(keyboard=reasons, resize_keyboard=True))

@dp.message(BookingState.selecting_purpose)
async def booking_purpose_selected(message: Message, state: FSMContext):
    purpose = message.text
    data = await state.get_data()
    pet_id = data.get('selected_pet_id')
    
    # Create Visit via API (Status: WAITING)
    success = await client.create_visit({
        "pet": pet_id,
        "purpose": purpose,
        "status": "WAITING", # or appropriate status
        "arrived_at": (datetime.now() + timedelta(days=1)).isoformat()
    })
    
    webapp_url = await client.get_system_setting('webapp_url') or "https://vetakhirovapp.vercel.app"
    if success:
        await message.answer("✅ Qabulga so'rov yuborildi! Tez orada siz bilan bog'lanamiz.", reply_markup=main_menu(webapp_url))
        
        # Notify Admin
        admin_id = await client.get_system_setting('admin_telegram_id')
        if admin_id:
            await message.bot.send_message(
                admin_id, 
                f"📝 <b>Yangi Qabul So'rovi!</b>\n\n👤 Mijoz: {message.from_user.full_name}\n📌 Maqsad: {purpose}"
            )
    else:
        await message.answer("Xatolik yuz berdi.", reply_markup=main_menu(webapp_url))
    await state.clear()

@dp.message(F.text == "💉 Vaksinalar")
async def vaccines_handler(message: Message):
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    
    if not customer:
        await message.answer("Iltimos, avval ro'yxatdan o'ting", reply_markup=guest_menu())
        return

    pets = await client.get_pets(customer['id'])
    if not pets:
        await message.answer("Sizda ro'yxatga olingan hayvonlar yo'q.")
        return

    has_info = False
    msg = ""
    for pet in pets:
        # API should ideally return vaccines inside pet object or separate endpoint
        # The PetSerializer in backend includes 'vaccines'
        if 'vaccines' in pet and pet['vaccines']:
            has_info = True
            msg += f"<b>{pet['name']} uchun vaksinalar:</b>\n"
            for vac in pet['vaccines']:
                date_str = vac.get('next_date', 'Noma\'lum')
                msg += f"- {vac.get('vaccine_name')}: {date_str} (Keyingi)\n"
            msg += "\n"
    
    if has_info:
        await message.answer(msg, parse_mode="HTML")
    else:
        await message.answer("Hozircha vaksina ma'lumotlari mavjud emas.")

@dp.message(F.text == "🛍 Mening buyurtmalarim")
async def my_orders_handler(message: Message):
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    
    if not customer:
        await message.answer("Buyurtmalarni ko'rish uchun avval ro'yxatdan o'ting.")
        return

    orders = await client.get_orders(customer['id'])
    if not orders:
        await message.answer("📭 Sizda hali buyurtmalar yo'q.")
        return
        
    text = "🛍 <b>Oxirgi buyurtmalaringiz:</b>\n\n"
    for order in orders[:5]:
        status_map = {
            'NEW': '🆕 Yangi',
            'PREPARING': '👨🍳 Tayyorlanmoqda',
            'ON_WAY': '🚚 Yo\'lda',
            'DELIVERED': '✅ Yetkazildi',
            'CANCELLED': '❌ Bekor qilindi'
        }
        status = status_map.get(order.get('status'), order.get('status'))
        created_at = order.get('created_at', '')[:10]
        text += f"🆔 <b>Order #{order['id']}</b>\n"
        text += f"📅 Sana: {created_at}\n"
        text += f"💰 Summa: {float(order['total_price']):,} so'm\n"
        text += f"📊 Holat: {status}\n\n"
        
    await message.answer(text, parse_mode="HTML")

@dp.message(F.text == "🔗 Referal")
async def referral_handler(message: Message):
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    
    if not customer:
        webapp_url = await client.get_system_setting('webapp_url')
        await message.answer("Referal tizimidan foydalanish uchun avval ro'yxatdan o'ting.", reply_markup=guest_menu(webapp_url))
        return

    # Ensure referral code exists via API
    # Since we can't 'save' to API easily if backend doesn't support auto-generating on read,
    # we assume backend Customer model generates it on save. 
    # If customer retrieved via API has no referral_code, we might need to trigger an update.
    # However, Customer model save() method auto-generates it.
    
    # Use Telegram ID as unique referral code
    user_id = message.from_user.id
    
    bot_info = await message.bot.get_me()
    bot_username = bot_info.username or "pet_shopuz_bot"
    
    ref_link = f"https://t.me/{bot_username}?start={user_id}"
    
    text = (
        f"🎉 <b>Do'stlarni taklif qiling va Spin yutib oling!</b>\n\n"
        f"Sizning referal havolangiz:\n"
        f"<code>{ref_link}</code>\n\n"
        f"Har bir taklif qilingan do'stingiz uchun 1 ta bepul Spin beriladi! 🎰"
    )
    
    # Share URL
    from urllib.parse import quote
    share_text = f"Assalomu alaykum! {customer['name']} sizni Vettakhirov klinikasining botiga taklif qilmoqda. Ro'yxatdan o'ting va sovg'alar yutib oling!"
    share_url = f"https://t.me/share/url?url={ref_link}&text={quote(share_text)}"
    
    kb = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="⤴️ Do'stlarga ulashish", url=share_url)]
    ])
    
    await message.answer(text, reply_markup=kb, parse_mode="HTML")

@dp.message(F.text == "📞 Bog'lanish")
async def contact_info_handler(message: Message):
    # Fetch dynamic message from backend settings
    contact_msg = await client.get_system_setting('contact_message')
    
    if not contact_msg:
        # Default fallback if setting not found
        contact_msg = (
            "📞 <b>Biz bilan bog'lanish:</b>\n\n"
            "📍 Manzil: Toshkent sh., Mirzo Ulug'bek tumani\n"
            "☎️ Telefon: +998 90 123 45 67\n"
            "🌐 Sayt: vet-clinic.uz"
        )
    
    text = (
        f"{contact_msg}\n\n"
        "Bot orqali xabar yozishingiz ham mumkin. Savolingiz bo'lsa, quyidagi tugmani bosing:"
    )
    kb = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="💬 Admin bilan bog'lanish", callback_data="chat_admin")]
    ])
    await message.answer(text, reply_markup=kb, parse_mode="HTML")

@dp.callback_query(F.data == "chat_admin")
async def chat_admin_start(callback: CallbackQuery, state: FSMContext):
    await state.set_state(ChatState.waiting_for_message)
    await callback.message.answer("⌨️ Savolingizni yoki xabaringizni yozib yuboring. Shifokorlarimiz sizga tez orada javob qaytarishadi.")
    await callback.answer()

@dp.message(ChatState.waiting_for_message)
async def chat_admin_message(message: Message, state: FSMContext):
    admin_id = await client.get_system_setting('admin_telegram_id')
    
    if not admin_id:
        await message.answer("Uzr, admin bilan bog'lanishda xatolik. Iltimos telefon qiling.")
        await state.clear()
        return

    # Forward to admin
    try:
        from_user = message.from_user.full_name
        user_id = message.from_user.id
        
        admin_msg = (
            f"🆘 <b>Yangi xabar!</b>\n\n"
            f"👤 Mijoz: {from_user} (ID: {user_id})\n"
            f"💬 Xabar: {message.text}"
        )
        
        kb = InlineKeyboardMarkup(inline_keyboard=[
            [InlineKeyboardButton(text="✍️ Javob berish", callback_data=f"reply_to_{user_id}")]
        ])
        
        await message.bot.send_message(chat_id=admin_id, text=admin_msg, reply_markup=kb, parse_mode="HTML")
        webapp_url = await client.get_system_setting('webapp_url')
        await message.answer("✅ Xabaringiz yuborildi. Tez orada javob qaytaramiz! 😊", reply_markup=main_menu(webapp_url))
        await state.clear()
    except Exception as e:
        logging.error(f"Support chat error: {e}")
        await message.answer("Xatolik yuz berdi. Iltimos, keyinroq urinib ko'ring.")

@dp.callback_query(F.data.startswith("reply_to_"))
async def admin_reply_start(callback: CallbackQuery, state: FSMContext):
    try:
        user_id = callback.data.split("_")[2]
        await state.update_data(reply_to_user_id=user_id)
        await state.set_state(ChatState.waiting_for_admin_reply)
        await callback.message.answer(f"⌨️ ID {user_id} li mijozga javobingizni yozing:")
        await callback.answer()
    except Exception as e:
        await callback.answer(f"Xatolik: {e}")

@dp.message(ChatState.waiting_for_admin_reply)
async def admin_reply_send(message: Message, state: FSMContext):
    data = await state.get_data()
    user_id = data.get('reply_to_user_id')
    
    try:
        await message.bot.send_message(
            chat_id=user_id,
            text=f"💬 <b>Admin javobi:</b>\n\n{message.text}",
            parse_mode="HTML"
        )
        await message.answer("✅ Javobingiz yuborildi.")
        await state.clear()
    except Exception as e:
        logging.error(f"Admin reply error: {e}")
        await message.answer(f"❌ Xabar yuborishda xatolik: {e}")

# --- Pet Logic ---
@dp.message(F.text == "🐾 Mening hayvonlarim")
async def my_pets_handler(message: Message):
    telegram_id = str(message.from_user.id)
    customer = await client.get_customer(telegram_id=telegram_id)
    
    webapp_url = await client.get_system_setting('webapp_url') or "https://vetakhirovapp.vercel.app"
    if not customer:
        debug_msg = f"Iltimos, avval ro'yxatdan o'ting\n\nDEBUG: ID={telegram_id} topilmadi. Backend: {BACKEND_URL}"
        await message.answer(debug_msg, reply_markup=guest_menu(webapp_url))
        return

    pets = customer.get('pets', [])
    # Fallback if empty (though customer usually returns it)
    if not pets:
        pets = await client.get_pets(customer['id'])
    if not pets:
        await message.answer("Sizda ro'yxatga olingan hayvonlar yo'q.")
    else:
        for pet in pets:
            response = f"🐶 <b>{pet['name']}</b> ({pet['species']})\nℹ️ Zoti: {pet.get('breed', '-')}\n🎂 Yoshi: {pet.get('age', '-')} yosh\n\n"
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

            # Rich Receipt logic
            receipt = f"🧾 <b>Buyurtma cheki #{order_id}</b>\n\n"
            items = order.get('items', [])
            for item in items:
                receipt += f"• {item['product_name']}\n  {item['quantity']} x {float(item['price']):,} = {float(item['price'])*item['quantity']:,} so'm\n"
            
            delivery_fee = float(order.get('delivery_fee') or 0)
            if delivery_fee > 0:
                receipt += f"\n🚚 Dastavka: {delivery_fee:,} so'm"
                
            receipt += f"\n\n💰 <b>Jami: {float(order['total_price']):,} UZS</b>\n"
            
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

# --- Rating Handler ---
@dp.callback_query(F.data.startswith("rate_"))
async def rate_handler(callback: CallbackQuery):
    try:
        parts = callback.data.split("_")
        if len(parts) != 3:
            await callback.answer("Xatolik", show_alert=True)
            return
            
        visit_id = parts[1]
        rating = int(parts[2])
        
        success = await client.submit_feedback(visit_id, rating)
        
        if success:
            await callback.answer("Rahmat! Bahongiz qabul qilindi.")
            await callback.message.edit_text(
                f"{callback.message.text}\n\n✅ <b>Sizning bahongiz:</b> {'⭐️' * rating}",
                parse_mode="HTML",
                reply_markup=None
            )
        else:
            await callback.answer("Bu qabulga allaqachon baho berilgan yoki xatolik yuz berdi.", show_alert=True)
            
    except Exception as e:
        logging.error(f"Rate handler error: {e}")
        await callback.answer("Xatolik yuz berdi")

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

async def notify_admin_about_order(bot, order_id, payment_method, photo_id=None, backend_url=None):
    try:
        # Re-fetch order to get updated details
        order = await client.get_order(order_id)
        if not order: return

        admin_id = await client.get_system_setting('admin_telegram_id')
        if not admin_id: return

        items_text = ""
        for item in order.get('items', []):
            items_text += f"▫️ {item['product_name']} ({item['quantity']} dona)\n"

        msg_text = (
            f"🚨 <b>Yangi Buyurtma! #{order_id}</b>\n"
            f"👤 Mijoz: {order.get('customer_name')}\n"
            f"📞 Tel: {order.get('customer_phone') or 'Noma\'lum'}\n"
            f"💰 Jami: {float(order['total_price']):,} so'm\n"
            f"💳 To'lov: {payment_method}\n\n"
            f"📦 <b>Mahsulotlar:</b>\n{items_text}\n"
            f"📍 Lokatsiya pastda."
        )

        kb = InlineKeyboardMarkup(inline_keyboard=[[
            InlineKeyboardButton(text="✅ Tasdiqlash", callback_data=f"approve_order_{order_id}")
        ]])

        if photo_id:
            await bot.send_photo(admin_id, photo_id, caption=msg_text, reply_markup=kb, parse_mode="HTML")
        else:
            await bot.send_message(admin_id, msg_text, reply_markup=kb, parse_mode="HTML")
        
        if order.get('latitude'):
            await bot.send_location(admin_id, order['latitude'], order['longitude'])

    except Exception as e:
        logging.error(f"Notify Admin Error: {e}")

@dp.message(OrderState.selecting_payment_method)
async def payment_method_handler(message: Message, state: FSMContext):
    data = await state.get_data()
    order_id = data.get('order_id')
    
    if message.text == "💵 Naqd pul":
        await client.update_order(order_id, {"payment_method": "CASH", "status": "new"})
        webapp_url = await client.get_system_setting('webapp_url') or "https://vetakhirovapp.vercel.app"
        await message.answer(
            "✅ <b>Buyurtmangiz qabul qilindi!</b>\nAdmin tasdiqlashini kuting.", 
            reply_markup=main_menu(webapp_url), 
            parse_mode="HTML"
        )
        await state.clear()
        await notify_admin_about_order(message.bot, order_id, "Naqd Pul")
            
    elif message.text == "💳 Karta orqali":
        await client.update_order(order_id, {"payment_method": "CARD"})
        await message.answer("Karta: 8600 0000 0000 0000. Chekni yuboring.", reply_markup=ReplyKeyboardRemove())
        await state.set_state(OrderState.waiting_for_payment_proof)

@dp.message(OrderState.waiting_for_payment_proof, F.photo)
async def payment_proof_handler(message: Message, state: FSMContext):
    data = await state.get_data()
    order_id = data.get('order_id')
    
    webapp_url = await client.get_system_setting('webapp_url') or "https://vetakhirovapp.vercel.app"
    await message.answer("✅ Chek qabul qilindi! Admin tasdiqlashini kuting.", reply_markup=main_menu(webapp_url))
    await state.clear()
    
    await notify_admin_about_order(message.bot, order_id, "Karta (Chek bilan)", message.photo[-1].file_id)

@dp.callback_query(F.data.startswith("approve_order_"))
async def approve_order_callback(callback: CallbackQuery):
    order_id = callback.data.split("_")[2]
    
    # Update Status via API
    # Assuming backend has status 'PREPARING' or 'confirmed'
    success = await client.update_order(order_id, {"status": "PREPARING"})
    
    if success:
        await callback.answer("✅ Buyurtma tasdiqlandi!")
        await callback.message.edit_reply_markup(reply_markup=None)
        await callback.message.reply("✅ Tasdiqlandi.")
        
        # Notify User (Need to get updated order to have customer ID but client doesn't store session)
        # We can try to get order again
        order = await client.get_order(order_id)
        if order:
            customer_id = order.get('customer')
            if customer_id:
                # Need customer details including TG ID. 
                # Order API usually returns customer detail OR just ID. 
                # If just ID, fetch customer
                if isinstance(customer_id, int):
                    customer = await client.get_customer_by_id(customer_id)
                    if customer and customer.get('telegram_id'):
                        try:
                            await callback.bot.send_message(
                                customer['telegram_id'],
                                f"✅ <b>Buyurtmangiz #{order_id} tasdiqlandi!</b>\nTez orada yetkazamiz."
                            )
                        except: pass
    else:
        await callback.answer("Xatolik yuz berdi", show_alert=True)

async def main() -> None:
    bot = Bot(token=TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
