import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem as CartItemType, formatPrice, useStore } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';

interface CartItemProps {
  item: CartItemType;
}

export const CartItem = ({ item }: CartItemProps) => {
  const updateQuantity = useStore((state) => state.updateQuantity);
  const removeFromCart = useStore((state) => state.removeFromCart);

  const handleIncrease = () => {
    hapticFeedback('light');
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleDecrease = () => {
    hapticFeedback('light');
    if (item.quantity === 1) {
      removeFromCart(item.id);
    } else {
      updateQuantity(item.id, item.quantity - 1);
    }
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-card p-4 shadow-card transition-all hover:shadow-soft">
      {/* Background decoration */}
      <div className="absolute -right-8 -bottom-8 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-all group-hover:bg-primary/10" />

      <div className="relative flex items-center gap-4">
        {/* Product image */}
        <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white text-3xl shadow-inner overflow-hidden">
          {item.image?.startsWith('http') || item.image?.startsWith('/') ? (
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            item.image || '🐾'
          )}
        </div>

        {/* Product info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-foreground truncate">{item.name}</h3>
          <p className="text-base font-black gradient-text">{formatPrice(item.price)}</p>
        </div>

        {/* Quantity controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleDecrease}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground transition-all hover:bg-destructive hover:text-destructive-foreground active:scale-90"
          >
            {item.quantity === 1 ? (
              <Trash2 className="h-4 w-4" />
            ) : (
              <Minus className="h-4 w-4" />
            )}
          </button>

          <span className="w-8 text-center text-lg font-black text-foreground">{item.quantity}</span>

          <button
            onClick={handleIncrease}
            className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary text-primary-foreground transition-all hover:scale-105 active:scale-90 shadow-button"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
