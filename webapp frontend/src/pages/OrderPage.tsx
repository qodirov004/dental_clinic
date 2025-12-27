import { useNavigate } from 'react-router-dom';
import { Check, X, Package, Truck, Receipt } from 'lucide-react';
import { Header } from '@/components/Header';
import { useStore, formatPrice } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';
import { toast } from 'sonner';

const DELIVERY_PRICE = 15000;

const OrderPage = () => {
  const navigate = useNavigate();
  const cart = useStore((state) => state.cart);
  const getCartTotal = useStore((state) => state.getCartTotal);

  const subtotal = getCartTotal();
  const total = subtotal + DELIVERY_PRICE;

  const handleConfirm = async () => {
    try {
      hapticFeedback('success');
      const { ShopAPI } = await import('@/lib/api');

      const telegramUser = (window as any).Telegram?.WebApp?.initDataUnsafe?.user;

      // Map mock IDs like 'f1', 'a1' to integers if possible, 
      // or send as is if backend handles strings. 
      // Based on previous analysis, backend expects integer IDs for Product.
      const items = cart.map(item => {
        const idString = item.id.toString();
        const numericId = parseInt(idString.replace(/\D/g, ''), 10);
        return {
          product_id: isNaN(numericId) ? item.id : numericId,
          quantity: item.quantity
        };
      });

      const orderData = {
        customer: null,
        customer_name: telegramUser ? `${telegramUser.first_name} ${telegramUser.last_name || ''}` : "Web App User",
        items_input: items,
        source: 'TELEGRAM_BOT'
      };

      const res = await ShopAPI.createOrder(orderData);

      if (res.status === 201) {
        toast.success("Buyurtma muvaffaqiyatli yaratildi!");

        // Send data to Bot
        if ((window as any).Telegram?.WebApp) {
          const data = {
            type: 'order_created',
            order_id: res.data.id
          };
          (window as any).Telegram.WebApp.sendData(JSON.stringify(data));
          // Close the WebApp after a short delay
          setTimeout(() => {
            (window as any).Telegram.WebApp.close();
          }, 500);
        } else {
          // Fallback for browser testing
          navigate("/payment");
        }
      }
    } catch (error: any) {
      console.error('Order creation failed', error);
      const errorMsg = error.response?.data?.detail || error.message || "Xatolik yuz berdi";
      toast.error(`Buyurtma yaratishda xatolik: ${errorMsg}`);
      hapticFeedback('error');
      // Do not navigate if it failed
    }
  };

  const handleCancel = () => {
    hapticFeedback('warning');
    navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-background bg-paw-pattern pb-44">
      <Header title="Buyurtma" showBack icon="📋" />

      <main className="px-4 pt-6 space-y-4">
        {/* Products summary */}
        <div className="animate-slide-up">
          <div className="glass rounded-3xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Package className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-black text-foreground">Mahsulotlar</h2>
            </div>
            <div className="space-y-3">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-xl">
                      {item.image}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground line-clamp-1">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.quantity} dona</p>
                    </div>
                  </div>
                  <p className="font-bold text-foreground">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Delivery info */}
        <div className="animate-slide-up stagger-1" style={{ opacity: 0 }}>
          <div className="glass rounded-3xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Truck className="h-5 w-5 text-success" />
              <h2 className="text-lg font-black text-foreground">Yetkazib berish</h2>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">Standart yetkazib berish</p>
              <p className="font-bold text-foreground">{formatPrice(DELIVERY_PRICE)}</p>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="animate-slide-up stagger-2" style={{ opacity: 0 }}>
          <div className="overflow-hidden rounded-3xl gradient-primary p-4 shadow-button">
            <div className="flex items-center gap-2 mb-4">
              <Receipt className="h-5 w-5 text-primary-foreground" />
              <h2 className="text-lg font-black text-primary-foreground">Hisob-kitob</h2>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-primary-foreground/80">
                <span>Mahsulotlar:</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-primary-foreground/80">
                <span>Yetkazib berish:</span>
                <span className="font-semibold">{formatPrice(DELIVERY_PRICE)}</span>
              </div>
            </div>

            <div className="border-t border-primary-foreground/20 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-primary-foreground">Jami:</span>
                <span className="text-2xl font-black text-primary-foreground">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Action buttons */}
      <div className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
        <div className="bg-gradient-to-t from-background via-background to-transparent h-8" />
        <div className="glass-strong rounded-t-3xl p-4 shadow-soft">
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl border-2 border-destructive bg-destructive/10 p-4 font-bold text-destructive transition-all hover:bg-destructive/20 active:scale-95"
            >
              <X className="h-5 w-5" />
              Bekor qilish
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl gradient-success p-4 font-bold text-primary-foreground shadow-lg transition-all hover:scale-[1.02] active:scale-95"
            >
              <Check className="h-5 w-5" />
              Tasdiqlash
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
