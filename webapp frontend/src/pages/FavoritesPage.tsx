import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { Header } from '@/components/Header';
import { ProductCard } from '@/components/ProductCard';
import { CartButton } from '@/components/CartButton';
import { ProductSkeleton } from '@/components/ui/skeleton';
import { useStore } from '@/lib/store';

const FavoritesPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const getFavoriteProducts = useStore((state) => state.getFavoriteProducts);
  const cart = useStore((state) => state.cart);
  
  const favorites = getFavoriteProducts();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`min-h-screen bg-background bg-paw-pattern ${cart.length > 0 ? 'pb-36' : 'pb-8'}`}>
      <Header
        title="Sevimlilar"
        showBack
        icon="❤️"
      />
      
      <main className="px-4 pt-6">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <ProductSkeleton />
              </div>
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="mb-6 relative">
              <div className="h-32 w-32 rounded-full bg-gradient-to-br from-pink/20 to-secondary/20 flex items-center justify-center animate-pulse-glow">
                <Heart className="h-16 w-16 text-pink" />
              </div>
              <div className="absolute -bottom-2 -right-2 h-12 w-12 rounded-full bg-muted flex items-center justify-center animate-bounce-soft">
                <span className="text-2xl">🐾</span>
              </div>
            </div>
            <h2 className="text-xl font-black text-foreground mb-2">Sevimlilar bo'sh</h2>
            <p className="text-muted-foreground mb-6 max-w-xs">
              Mahsulotlarni ❤️ tugmasi orqali sevimlilarga qo'shing
            </p>
            <button
              onClick={() => navigate('/home')}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl gradient-primary text-primary-foreground font-bold shadow-button transition-all active:scale-95"
            >
              <ShoppingBag className="h-5 w-5" />
              Xarid qilish
            </button>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm font-medium text-muted-foreground animate-fade-in">
              {favorites.length} ta sevimli mahsulot
            </p>
            <div className="grid grid-cols-2 gap-3">
              {favorites.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-scale-in"
                  style={{ 
                    opacity: 0,
                    animationDelay: `${index * 50}ms`,
                    animationFillMode: 'forwards'
                  }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </>
        )}
      </main>
      
      <CartButton />
    </div>
  );
};

export default FavoritesPage;