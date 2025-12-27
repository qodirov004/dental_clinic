import { ShoppingCart, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore, formatPrice } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';

export const CartButton = () => {
  const navigate = useNavigate();
  const cart = useStore((state) => state.cart);
  const getCartCount = useStore((state) => state.getCartCount);
  const getCartTotal = useStore((state) => state.getCartTotal);

  const count = getCartCount();
  const total = getCartTotal();

  if (cart.length === 0) return null;

  const handleClick = () => {
    hapticFeedback('medium');
    navigate('/cart');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 p-4 pb-6 safe-bottom pointer-events-none">
      {/* Blur background */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none" />
      
      <button
        onClick={handleClick}
        className="pointer-events-auto relative w-full overflow-hidden rounded-2xl gradient-primary p-4 shadow-button transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] animate-slide-up animate-pulse-glow"
      >
        {/* Shimmer overlay */}
        <div className="absolute inset-0 animate-shimmer pointer-events-none" />
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-12 w-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-primary-foreground" />
              </div>
              {/* Badge */}
              <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground text-xs font-black text-primary animate-bounce-soft">
                {count}
              </span>
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-primary-foreground">Savatcha</p>
              <p className="text-xs text-primary-foreground/80">{count} dona mahsulot</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-lg font-black text-primary-foreground">{formatPrice(total)}</span>
            <div className="h-10 w-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
              <ArrowRight className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};