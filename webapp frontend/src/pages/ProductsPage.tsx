import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Header } from '@/components/Header';
import { ProductCard } from '@/components/ProductCard';
import { CartButton } from '@/components/CartButton';
import { ProductSkeleton } from '@/components/ui/skeleton';
import { useStore, getProductsByCategory } from '@/lib/store';

const ProductsPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const selectedCategory = useStore((state) => state.selectedCategory);
  const cart = useStore((state) => state.cart);

  useEffect(() => {
    if (!selectedCategory) {
      navigate('/');
    }
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, [selectedCategory, navigate]);

  if (!selectedCategory) return null;

  const products = getProductsByCategory(selectedCategory.id);

  return (
    <div className={`min-h-screen bg-background bg-paw-pattern ${cart.length > 0 ? 'pb-36' : 'pb-8'}`}>
      <Header
        title={selectedCategory.name}
        showBack
        icon={selectedCategory.icon}
      />
      
      <main className="px-4 pt-6">
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-3xl bg-muted">
              <Package className="h-12 w-12 text-muted-foreground" />
            </div>
            <p className="text-lg font-bold text-foreground">Mahsulot yo'q</p>
            <p className="text-muted-foreground">Bu kategoriyada hozircha mahsulot yo'q</p>
          </div>
        ) : isLoading ? (
          // Skeleton loading
          <>
            <div className="mb-4 h-5 w-32 rounded bg-muted animate-pulse" />
            <div className="grid grid-cols-2 gap-3">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                  <ProductSkeleton />
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="mb-4 text-sm font-medium text-muted-foreground animate-fade-in">
              {products.length} ta mahsulot topildi
            </p>
            <div className="grid grid-cols-2 gap-3">
              {products.map((product, index) => (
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

export default ProductsPage;
