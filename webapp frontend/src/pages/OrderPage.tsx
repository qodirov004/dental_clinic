import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Check, X, Package, Truck, Receipt, Ticket, ChevronRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import clsx from 'clsx';
import { useStore, formatPrice } from '@/lib/store';
import { hapticFeedback, getTelegramUser } from '@/lib/telegram';
import { toast } from 'sonner';

const DELIVERY_PRICE = 15000;

const OrderPage = () => {
  const navigate = useNavigate();
  const cart = useStore((state) => state.cart);
  const clearCart = useStore((state) => state.clearCart);
  const getCartTotal = useStore((state) => state.getCartTotal);

  const subtotal = getCartTotal();
  const [discount, setDiscount] = useState(0);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isCouponDrawerOpen, setIsCouponDrawerOpen] = useState(false);

  // Calculate total with discount
  // If free delivery prize, we remove delivery price from total calc logic if we treat it visually separate
  // But wait, the total calculation above lines 16-17 was:
  // const total = subtotal + DELIVERY_PRICE;

  // Revised calc:
  let deliveryCost = DELIVERY_PRICE;
  let computedSubtotal = subtotal;

  if (selectedCoupon) {
    const name = selectedCoupon.prize_details.name.toLowerCase();
    if (name.includes('5%')) {
      // Discount on items
      const disc = subtotal * 0.05;
      computedSubtotal = subtotal - disc;
    } else if (name.includes('10%')) {
      const disc = subtotal * 0.10;
      computedSubtotal = subtotal - disc;
    } else if (name.includes('bepul') || name.includes('free delivery')) {
      deliveryCost = 0;
    }
    // Other prizes might be gifts, no price change
  }

  const total = computedSubtotal + deliveryCost;
  const discountAmount = (subtotal + DELIVERY_PRICE) - total;

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      // Dynamic import to avoid circular dependency issues if any, or just standard import
      const { GamesAPI } = await import('@/lib/api');
      const res = await GamesAPI.getMyPrizes();
      // Filter only active unused coupons
      // Backend filter(is_used=False) is better but currently returns all history logic.
      // Let's filter client side based on MyPrizesView logic (it fetches is_win=True).
      // We need is_used=False
      const active = res.data.filter((p: any) => !p.is_used);
      setCoupons(active);
    } catch (e) {
      console.error("Error loading coupons", e);
    }
  };

  const handleSelectCoupon = (coupon: any) => {
    if (selectedCoupon?.id === coupon.id) {
      setSelectedCoupon(null); // Deselect
    } else {
      setSelectedCoupon(coupon);
      hapticFeedback('selection');
      toast.success("Kupon tanlandi!");
    }
    setIsCouponDrawerOpen(false);
  };

  const handleConfirm = async () => {
    try {
      hapticFeedback('success');
      const { ShopAPI } = await import('@/lib/api');

      const telegramUser = getTelegramUser();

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
        telegram_id: telegramUser?.id,
        items_input: items,
        delivery_fee: DELIVERY_PRICE,
        source: 'TELEGRAM_BOT',
        coupon_code: selectedCoupon?.coupon_code || undefined // Send coupon code
      };

      const res = await ShopAPI.createOrder(orderData);

      if (res.status === 201) {
        toast.success("Buyurtma muvaffaqiyatli yaratildi!");
        clearCart();

        // Send data to Bot
        if ((window as any).Telegram?.WebApp) {
          const data = {
            type: 'order_created',
            order_id: res.data.id,
            // Pass user info if we are mocking it for the bot side logic too if needed, 
            // but the bot usually gets from_user from the event.
            mock_user_id: telegramUser?.id === 7102675435 ? 7102675435 : undefined
          };

          try {
            (window as any).Telegram.WebApp.sendData(JSON.stringify(data));
          } catch (e) {
            console.warn("Could not sendData (probably in browser):", e);
          }

          // In local browser development, don't close, navigate to success
          if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            navigate("/success");
          } else {
            // Close the WebApp after a short delay in real Telegram
            setTimeout(() => {
              (window as any).Telegram.WebApp.close();
            }, 500);
          }
        } else {
          // Fallback for browser testing
          navigate("/success");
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
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted shrink-0 overflow-hidden">
                      {item.image?.startsWith('http') || item.image?.startsWith('/') ? (
                        <img
                          src={item.image.startsWith('http') ? item.image : `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${item.image}`}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xl">{item.image}</span>
                      )}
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
              <div className="flex flex-col items-end">
                <p className={clsx("font-bold text-foreground", deliveryCost === 0 && "line-through text-gray-400 text-xs")}>
                  {formatPrice(DELIVERY_PRICE)}
                </p>
                {deliveryCost === 0 && <span className="text-success font-bold text-sm">BEPUL</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Coupons */}
        <div className="animate-slide-up stagger-1" style={{ opacity: 0 }}>
          <Drawer open={isCouponDrawerOpen} onOpenChange={setIsCouponDrawerOpen}>
            <DrawerTrigger asChild>
              <div className="glass rounded-3xl p-4 active:scale-[0.98] transition-transform cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-purple-500" />
                    <h2 className="text-lg font-black text-foreground">Kupon / Promokod</h2>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>

                {selectedCoupon ? (
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedCoupon.prize_details.image.startsWith('http') ? selectedCoupon.prize_details.image : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}${selectedCoupon.prize_details.image}`}
                        alt="Prize"
                        className="w-10 h-10 object-contain"
                      />
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{selectedCoupon.prize_details.name}</p>
                        <p className="text-xs text-purple-600 font-mono">{selectedCoupon.coupon_code}</p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedCoupon(null); }}
                      className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50"
                    >
                      <X className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {coupons.length > 0 ? `${coupons.length} ta kupon mavjud` : "Kuponlar mavjud emas"}
                  </p>
                )}
              </div>
            </DrawerTrigger>
            <DrawerContent>
              <div className="mx-auto w-full max-w-sm pb-8">
                <DrawerHeader>
                  <DrawerTitle className="text-center text-xl font-bold">Mening Yutuqlarim</DrawerTitle>
                </DrawerHeader>
                <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
                  {coupons.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Sizda faol kuponlar yo'q</p>
                  ) : (
                    coupons.map(coupon => (
                      <div
                        key={coupon.id}
                        onClick={() => handleSelectCoupon(coupon)}
                        className={clsx(
                          "flex items-center gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer",
                          selectedCoupon?.id === coupon.id
                            ? "border-purple-500 bg-purple-50"
                            : "border-gray-100 bg-white hover:border-gray-200"
                        )}
                      >
                        <div className="w-12 h-12 bg-gray-50 rounded-lg p-2 flex items-center justify-center">
                          <img
                            src={coupon.prize_details.image.startsWith('http') ? coupon.prize_details.image : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}${coupon.prize_details.image}`}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900">{coupon.prize_details.name}</h4>
                          <p className="text-xs text-gray-500">{coupon.prize_details.description}</p>
                        </div>
                        {selectedCoupon?.id === coupon.id && (
                          <Check className="w-6 h-6 text-purple-600" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </DrawerContent>
          </Drawer>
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
                <div className="text-right">
                  {deliveryCost < DELIVERY_PRICE && <span className="line-through text-xs mr-2 opacity-70">{formatPrice(DELIVERY_PRICE)}</span>}
                  <span className="font-semibold">{formatPrice(deliveryCost)}</span>
                </div>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-yellow-300">
                  <span>Chegirma:</span>
                  <span className="font-bold">-{formatPrice(discountAmount)}</span>
                </div>
              )}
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
