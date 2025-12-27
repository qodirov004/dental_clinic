import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { CartItem } from '@/components/CartItem';
import { useStore, formatPrice } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';

const CartPage = () => {
  const navigate = useNavigate();
  const cart = useStore((state) => state.cart);
  const getCartTotal = useStore((state) => state.getCartTotal);

  const total = getCartTotal();

  const handleOrder = () => {
    hapticFeedback('success');
    navigate('/order');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background bg-paw-pattern">
        <Header title="Savatcha" showBack icon="🛒" />
        <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
          <div className="mb-6 animate-float">
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-muted">
              <ShoppingCart className="h-16 w-16 text-muted-foreground" />
            </div>
          </div>
          <h2 className="mb-2 text-2xl font-black text-foreground animate-slide-up">Savatcha bo'sh</h2>
          <p className="mb-8 text-muted-foreground animate-slide-up stagger-1">
            Mahsulotlarni qo'shing va buyurtma bering
          </p>
          <button 
            onClick={() => navigate('/')} 
            className="rounded-2xl gradient-primary px-8 py-4 font-bold text-primary-foreground shadow-button transition-all hover:scale-105 active:scale-95 animate-slide-up stagger-2"
          >
            Xarid qilish
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-paw-pattern pb-44">
      <Header title="Savatcha" showBack icon="🛒" />
      
      <main className="space-y-3 px-4 pt-6">
        {cart.map((item, index) => (
          <div 
            key={item.id} 
            className="animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <CartItem item={item} />
          </div>
        ))}
      </main>
      
      {/* Bottom checkout panel */}
      <div className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
        <div className="bg-gradient-to-t from-background via-background to-transparent h-8" />
        <div className="glass-strong rounded-t-3xl p-4 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Jami summa</p>
              <p className="text-2xl font-black gradient-text">{formatPrice(total)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Mahsulotlar</p>
              <p className="text-lg font-bold text-foreground">{cart.length} dona</p>
            </div>
          </div>
          
          <button 
            onClick={handleOrder} 
            className="w-full overflow-hidden rounded-2xl gradient-primary p-4 shadow-button transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="flex items-center justify-center gap-3">
              <ShoppingBag className="h-6 w-6 text-primary-foreground" />
              <span className="text-lg font-black text-primary-foreground">Buyurtma berish</span>
              <ArrowRight className="h-5 w-5 text-primary-foreground" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
