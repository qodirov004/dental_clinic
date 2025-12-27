import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, Truck, Gift, Heart } from 'lucide-react';
import { CategoryCard } from '@/components/CategoryCard';
import { SearchModal } from '@/components/SearchModal';
import { CartButton } from '@/components/CartButton';
import { CategorySkeleton } from '@/components/ui/skeleton';
import { categories, useStore } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';

const HomePage = () => {
  const navigate = useNavigate();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const setSelectedCategory = useStore((state) => state.setSelectedCategory);
  const setProducts = useStore((state) => state.setProducts);
  const favorites = useStore((state) => state.favorites);
  const cart = useStore((state) => state.cart);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { ShopAPI } = await import('@/lib/api');
        const res = await ShopAPI.getProducts();
        // Convert string price to number if needed, though usually it's number in JSON
        setProducts(res.data);
      } catch (error) {
        console.error('Failed to fetch products', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [setProducts]);

  const handleCategoryClick = (category: typeof categories[0]) => {
    setSelectedCategory(category);
    navigate('/products');
  };

  const handleSearchClick = () => {
    hapticFeedback('light');
    setIsSearchOpen(true);
  };

  const handleFavoritesClick = () => {
    hapticFeedback('light');
    navigate('/favorites');
  };

  return (
    <div className={`min-h-screen bg-background bg-paw-pattern ${cart.length > 0 ? 'pb-28' : ''}`}>
      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Hero Header */}
      <header className="relative overflow-hidden gradient-hero px-4 pt-6 pb-12">
        {/* Floating decorations */}
        <div className="absolute top-4 right-4 text-4xl animate-float opacity-80">🐕</div>
        <div className="absolute top-14 right-20 text-2xl animate-float-delayed opacity-60">🐾</div>
        <div className="absolute bottom-8 left-4 text-3xl animate-float opacity-70">🐱</div>

        {/* Shimmer overlay */}
        <div className="absolute inset-0 animate-shimmer pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3 animate-scale-in">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm shadow-lg">
                <span className="text-3xl">🐾</span>
              </div>
              <div className="animate-slide-up">
                <h1 className="text-2xl font-black text-primary-foreground tracking-tight">
                  Pet Shop
                </h1>
                <p className="text-xs text-primary-foreground/80 font-medium">
                  Uy hayvonlari uchun eng yaxshisi
                </p>
              </div>
            </div>

            {/* Favorites Button */}
            <button
              onClick={handleFavoritesClick}
              className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm transition-all active:scale-95 hover:bg-primary-foreground/30 animate-scale-in"
            >
              <Heart className="h-6 w-6 text-primary-foreground" />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-bold text-primary-foreground">
                  {favorites.length}
                </span>
              )}
            </button>
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearchClick}
            className="mt-2 w-full animate-slide-up stagger-2"
          >
            <div className="glass rounded-2xl p-4 flex items-center gap-3 transition-all active:scale-[0.98] hover:bg-card/80">
              <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
              <span className="text-sm font-medium text-muted-foreground flex-1 text-left">
                Mahsulot qidirish...
              </span>
              <div className="flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-xs font-bold text-primary">300+</span>
              </div>
            </div>
          </button>
        </div>

        {/* Wave decoration */}
        <svg className="absolute -bottom-1 left-0 right-0 w-full" viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0 60V30C240 50 480 10 720 30C960 50 1200 10 1440 30V60H0Z" fill="hsl(var(--background))" />
        </svg>
      </header>

      <main className="px-4 pt-4 pb-8">
        {/* Categories Section */}
        <div className="mb-6">
          <h2 className="mb-4 text-lg font-black text-foreground flex items-center gap-2 animate-slide-up stagger-3">
            <span className="gradient-text">Kategoriyalar</span>
            <span className="text-xl">📦</span>
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {isLoading ? (
              <>
                {[...Array(7)].map((_, index) => (
                  <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                    <CategorySkeleton />
                  </div>
                ))}
              </>
            ) : (
              categories.map((category, index) => (
                <div
                  key={category.id}
                  className="animate-scale-in"
                  style={{
                    opacity: 0,
                    animationDelay: `${index * 60}ms`,
                    animationFillMode: 'forwards'
                  }}
                >
                  <CategoryCard
                    category={category}
                    onClick={() => handleCategoryClick(category)}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Promo Cards */}
        <div className="space-y-3">
          {/* Free Delivery Card */}
          <div className="animate-slide-up stagger-6" style={{ opacity: 0 }}>
            <div className="relative overflow-hidden rounded-3xl gradient-success p-5 shadow-soft">
              <div className="absolute -right-4 -bottom-4 text-8xl opacity-20 rotate-12">🚚</div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm animate-bounce-soft">
                  <Truck className="h-7 w-7 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-primary-foreground">Bepul yetkazish!</h3>
                  <p className="text-sm text-primary-foreground/80 font-medium">
                    100,000 so'mdan ortiq buyurtmalarga
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Gift Card */}
          <div className="animate-slide-up stagger-7" style={{ opacity: 0 }}>
            <div className="relative overflow-hidden rounded-3xl gradient-secondary p-5 shadow-pink-glow">
              <div className="absolute -right-4 -bottom-4 text-8xl opacity-20 -rotate-12">🎁</div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground/10 backdrop-blur-sm animate-wiggle">
                  <Gift className="h-7 w-7 text-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-foreground">Sovg'a oling!</h3>
                  <p className="text-sm text-foreground/70 font-medium">
                    Har bir buyurtmada bonus ball
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <CartButton />
    </div>
  );
};

export default HomePage;