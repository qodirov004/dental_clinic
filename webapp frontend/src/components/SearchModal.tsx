import { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight, Clock, TrendingUp, Filter, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore, categories, Product, formatPrice, Category } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';
import { SearchResultSkeleton } from '@/components/ui/skeleton';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const recentSearches = ['Royal Canin', 'Tasma', "O'yinchoq"];
const trendingItems = ['Mushuk ovqati', 'It kiyimi', 'Vitaminlar'];

export const SearchModal = ({ isOpen, onClose }: SearchModalProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const allProducts = useStore((state) => state.products);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (query.trim() || selectedCategory) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        let filtered = allProducts;

        if (selectedCategory) {
          filtered = filtered.filter(product => product.category === selectedCategory);
        }

        if (query.trim()) {
          filtered = filtered.filter(product =>
            product.name.toLowerCase().includes(query.toLowerCase())
          );
        }

        setResults(filtered);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timer);
    } else {
      setResults([]);
      setIsSearching(false);
    }
  }, [query, selectedCategory]);

  const handleProductClick = (product: Product) => {
    hapticFeedback('light');
    onClose();
    navigate(`/product/${product.id}`);
  };

  const handleSuggestionClick = (suggestion: string) => {
    hapticFeedback('light');
    setQuery(suggestion);
  };

  const handleCategoryClick = (categoryId: string) => {
    hapticFeedback('light');
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
  };

  const handleClose = () => {
    hapticFeedback('light');
    setQuery('');
    setSelectedCategory(null);
    onClose();
  };

  const clearFilters = () => {
    hapticFeedback('light');
    setQuery('');
    setSelectedCategory(null);
  };

  if (!isOpen) return null;

  const hasFilters = query.trim() || selectedCategory;

  return (
    <div className="fixed inset-0 z-[100] animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/98 backdrop-blur-xl"
        onClick={handleClose}
      />

      {/* Content */}
      <div className="relative h-full flex flex-col">
        {/* Search Header */}
        <div className="p-4 animate-slide-up">
          <div className="relative flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Mahsulot qidirish..."
                className="w-full h-14 pl-12 pr-12 rounded-2xl bg-muted/80 border-2 border-transparent focus:border-primary focus:bg-card text-foreground placeholder:text-muted-foreground font-medium transition-all outline-none"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-muted-foreground/20 flex items-center justify-center transition-all active:scale-95"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <button
              onClick={handleClose}
              className="h-14 px-5 rounded-2xl bg-muted/80 text-muted-foreground font-bold transition-all active:scale-95 hover:bg-muted"
            >
              Bekor
            </button>
          </div>

          {/* Category Filters */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm transition-all active:scale-95 ${selectedCategory === category.id
                  ? 'gradient-primary text-primary-foreground shadow-button'
                  : 'bg-muted/80 text-foreground hover:bg-muted'
                  }`}
              >
                <span>{category.icon}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>

          {/* Active Filters Indicator */}
          {hasFilters && (
            <div className="mt-3 flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Filter className="h-4 w-4" />
                <span>{results.length} ta natija</span>
              </div>
              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-primary transition-all active:scale-95"
              >
                Tozalash
              </button>
            </div>
          )}
        </div>

        {/* Results / Suggestions */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          {hasFilters ? (
            // Search Results
            <div className="animate-fade-in">
              {isSearching ? (
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <SearchResultSkeleton key={i} />
                  ))}
                </div>
              ) : results.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center animate-scale-in">
                  <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Package className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <p className="font-bold text-foreground mb-1">Hech narsa topilmadi</p>
                  <p className="text-sm text-muted-foreground">Boshqa so'z yoki kategoriya tanlang</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((product, index) => (
                    <button
                      key={product.id}
                      onClick={() => handleProductClick(product)}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl bg-card shadow-card transition-all active:scale-[0.98] hover:shadow-soft animate-scale-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-muted overflow-hidden">
                        {product.image?.startsWith('http') || product.image?.startsWith('/') ? (
                          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-4xl">{product.image || '🐾'}</span>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-bold text-foreground line-clamp-1">{product.name}</p>
                        <p className="text-sm font-black gradient-text">{formatPrice(product.price)}</p>
                        {product.oldPrice && (
                          <p className="text-xs text-muted-foreground line-through">{formatPrice(product.oldPrice)}</p>
                        )}
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            // Suggestions
            <div className="space-y-6 animate-fade-in">
              {/* Recent Searches */}
              <div className="animate-slide-up">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-bold text-muted-foreground">So'nggi qidiruvlar</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleSuggestionClick(item)}
                      className="px-4 py-2.5 rounded-full bg-muted/80 text-sm font-semibold text-foreground transition-all active:scale-95 hover:bg-muted"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Trending */}
              <div className="animate-slide-up stagger-1" style={{ opacity: 0 }}>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-sm font-bold text-muted-foreground">Trendda</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {trendingItems.map((item) => (
                    <button
                      key={item}
                      onClick={() => handleSuggestionClick(item)}
                      className="px-4 py-2.5 rounded-full bg-primary/10 text-sm font-semibold text-primary transition-all active:scale-95 hover:bg-primary/20"
                    >
                      🔥 {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Products */}
              <div className="animate-slide-up stagger-2" style={{ opacity: 0 }}>
                <h3 className="text-sm font-bold text-muted-foreground mb-3">Mashhur mahsulotlar</h3>
                <div className="grid grid-cols-2 gap-3">
                  {allProducts.slice(0, 4).map((product, index) => (
                    <button
                      key={product.id}
                      onClick={() => handleProductClick(product)}
                      className="p-4 rounded-2xl bg-card shadow-card text-left transition-all active:scale-95 hover:shadow-soft animate-scale-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex h-14 items-center justify-center mb-2 overflow-hidden bg-white rounded-lg">
                        {product.image?.startsWith('http') || product.image?.startsWith('/') ? (
                          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-4xl">{product.image || '🐾'}</span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-foreground line-clamp-1">{product.name}</p>
                      <p className="text-sm font-black gradient-text">{formatPrice(product.price)}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};