import { Plus, Check } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product, formatPrice, useStore } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();
  const addToCart = useStore((state) => state.addToCart);
  const cart = useStore((state) => state.cart);

  const cartItem = cart.find(item => item.id === product.id);
  const quantity = cartItem?.quantity || 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    hapticFeedback('medium');
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 500);
  };

  const handleCardClick = () => {
    hapticFeedback('light');
    navigate(`/product/${product.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative overflow-hidden rounded-2xl bg-card shadow-card transition-all duration-300 hover:shadow-soft card-3d cursor-pointer">
      {/* Quantity badge */}
      {quantity > 0 && (
        <div className="absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full gradient-primary text-xs font-bold text-primary-foreground shadow-lg animate-scale-in">
          {quantity}
        </div>
      )}

      {/* Stock badge */}
      {product.stock <= 0 && (
        <div className="absolute top-2 left-2 z-10 px-2 py-1 rounded-lg bg-red-500 text-white text-xs font-bold shadow-lg">
          Tugagan
        </div>
      )}
      {product.stock > 0 && product.stock <= 10 && (
        <div className="absolute top-2 left-2 z-10 px-2 py-1 rounded-lg bg-orange-500 text-white text-xs font-bold shadow-lg">
          {product.stock} ta qoldi
        </div>
      )}

      <div className="relative flex h-24 items-center justify-center bg-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent" />
        {product.image?.startsWith('http') || product.image?.startsWith('/') ? (
          <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
        ) : (
          <span className="text-5xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 drop-shadow-lg">
            {product.image || '🐾'}
          </span>
        )}
      </div>

      {/* Product info */}
      <div className="p-3">
        <h3 className="mb-1 text-sm font-bold text-foreground line-clamp-2 min-h-[2.5rem] leading-tight">
          {product.name}
        </h3>

        <div className="flex items-center justify-between gap-2">
          <p className="text-base font-black gradient-text">{formatPrice(product.price)}</p>

          <button
            onClick={handleAdd}
            disabled={product.stock <= 0}
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 active:scale-90 ${product.stock <= 0
                ? 'bg-gray-300 cursor-not-allowed'
                : added
                  ? 'gradient-success shadow-lg'
                  : 'gradient-primary shadow-button hover:scale-105'
              }`}
          >
            {added ? (
              <Check className="h-5 w-5 text-primary-foreground animate-scale-in" />
            ) : (
              <Plus className="h-5 w-5 text-primary-foreground" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
