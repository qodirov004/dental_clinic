import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, ShoppingCart, Heart, Share2, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { formatPrice, useStore, getProductsByCategory, Product } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';
import { CartButton } from '@/components/CartButton';
import { ProductDetailSkeleton } from '@/components/ui/skeleton';

const ProductDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const addToCart = useStore((state) => state.addToCart);
  const cart = useStore((state) => state.cart);
  const updateQuantity = useStore((state) => state.updateQuantity);
  const toggleFavorite = useStore((state) => state.toggleFavorite);
  const isFavorite = useStore((state) => state.isFavorite);

  const allProducts = useStore((state) => state.products);
  const product = allProducts.find(p => p.id.toString() === id?.toString());
  const cartItem = cart.find(item => item.id.toString() === id?.toString());
  const quantity = cartItem?.quantity || 0;
  const isProductFavorite = product ? isFavorite(product.id) : false;

  // Get product images or create array from single image
  const productImages = product?.images || (product ? [product.image] : []);

  // Get related products from same category
  const relatedProducts = product
    ? getProductsByCategory(product.category).filter(p => p.id !== product.id).slice(0, 4)
    : [];

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedImageIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!product) {
      navigate('/home');
    }
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, [product, navigate, id]);

  if (!product) return null;

  if (isLoading) {
    return <ProductDetailSkeleton />
  }

  const handleAddToCart = () => {
    hapticFeedback('success');
    addToCart(product);
  };

  const handleIncrement = () => {
    hapticFeedback('light');
    addToCart(product);
  };

  const handleDecrement = () => {
    hapticFeedback('light');
    if (quantity > 0) {
      updateQuantity(product.id, quantity - 1);
    }
  };

  const handleFavorite = () => {
    hapticFeedback('medium');
    toggleFavorite(product.id);
  };

  const handleShare = () => {
    hapticFeedback('light');
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `${product.name} - ${formatPrice(product.price)}`,
        url: window.location.href,
      });
    }
  };

  const handleRelatedProductClick = (relatedProduct: Product) => {
    hapticFeedback('light');
    setIsLoading(true);
    navigate(`/product/${relatedProduct.id}`);
  };

  const scrollPrev = () => {
    if (emblaApi) {
      hapticFeedback('light');
      emblaApi.scrollPrev();
    }
  };

  const scrollNext = () => {
    if (emblaApi) {
      hapticFeedback('light');
      emblaApi.scrollNext();
    }
  };

  const discountPercent = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return (
    <div className={`min-h-screen bg-background ${cart.length > 0 ? 'pb-44' : 'pb-32'}`}>
      {/* Header */}
      <header className="sticky top-0 z-50 glass-strong">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted/80 backdrop-blur-sm transition-all active:scale-95 hover:bg-muted"
          >
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </button>

          <div className="flex gap-2">
            <button
              onClick={handleShare}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted/80 backdrop-blur-sm transition-all active:scale-95 hover:bg-muted"
            >
              <Share2 className="h-5 w-5 text-foreground" />
            </button>
            <button
              onClick={handleFavorite}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-all active:scale-95 ${isProductFavorite
                ? 'bg-destructive/20 shadow-pink-glow'
                : 'bg-muted/80 backdrop-blur-sm hover:bg-muted'
                }`}
            >
              <Heart className={`h-5 w-5 transition-all duration-300 ${isProductFavorite
                ? 'fill-destructive text-destructive scale-110'
                : 'text-foreground'
                }`} />
            </button>
          </div>
        </div>
      </header>

      {/* Product Image Carousel */}
      <div className="relative animate-fade-in">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {productImages.map((img, index) => (
              <div
                key={index}
                className="flex-[0_0_100%] min-w-0"
              >
                <div className="flex h-72 items-center justify-center bg-white overflow-hidden relative">
                  {img?.startsWith('http') || img?.startsWith('/') ? (
                    <img src={img} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[10rem] drop-shadow-2xl animate-float select-none">
                      {img || '🐾'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Controls */}
        {productImages.length > 1 && (
          <>
            <button
              onClick={scrollPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm shadow-card transition-all active:scale-95"
            >
              <ChevronLeft className="h-5 w-5 text-foreground" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm shadow-card transition-all active:scale-95"
            >
              <ChevronRight className="h-5 w-5 text-foreground" />
            </button>
          </>
        )}

        {/* Dots indicator */}
        {productImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {productImages.map((_, index) => (
              <button
                key={index}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`h-2 rounded-full transition-all duration-300 ${index === selectedImageIndex
                  ? 'w-6 bg-primary'
                  : 'w-2 bg-muted-foreground/30'
                  }`}
              />
            ))}
          </div>
        )}

        {/* Decorative elements */}
        <div className="absolute top-8 left-8 h-24 w-24 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-8 right-8 h-20 w-20 rounded-full bg-secondary/20 blur-2xl pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent pointer-events-none" />
      </div>

      {/* Product Info */}
      <div className="relative -mt-8 rounded-t-[2.5rem] bg-background px-4 pt-6 animate-slide-up">
        {/* Category badge */}
        <div className="mb-3 flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
            {product.category === 'food' && '🍖 Oziq-ovqat'}
            {product.category === 'accessories' && '🦴 Aksessuarlar'}
            {product.category === 'toys' && "🎾 O'yinchoqlar"}
            {product.category === 'filler' && '🧱 Napolnitel'}
            {product.category === 'vitamins' && '💊 Vitaminlar'}
            {product.category === 'clothes' && '👕 Kiyimlar'}
            {product.category === 'other' && '📦 Boshqalar'}
          </span>
          {discountPercent > 0 && (
            <span className="rounded-full bg-success/20 px-2.5 py-1 text-xs font-bold text-success animate-pulse">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Name */}
        <h1 className="text-2xl font-black text-foreground mb-3 leading-tight">
          {product.name}
        </h1>

        {/* Price */}
        <div className="flex items-baseline gap-3 mb-5">
          <span className="text-3xl font-black gradient-text">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-lg text-muted-foreground line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Description */}
        <div className="mb-6 animate-slide-up stagger-1" style={{ opacity: 0 }}>
          <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
            <span className="h-1 w-4 rounded-full gradient-primary" />
            Tavsif
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {product.description || 'Uy hayvonlaringiz uchun eng sifatli mahsulot. Premium sifat kafolati bilan. Tabiiy ingredientlardan tayyorlangan, hayvonlar salomatligi uchun foydali.'}
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3 mb-6 animate-slide-up stagger-2" style={{ opacity: 0 }}>
          <div className="flex flex-col items-center p-4 rounded-2xl bg-muted/50 border border-border/50 transition-all hover:bg-muted">
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center mb-2">
              <Truck className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xs font-semibold text-foreground text-center">Tez yetkazish</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-2xl bg-muted/50 border border-border/50 transition-all hover:bg-muted">
            <div className="h-10 w-10 rounded-xl gradient-success flex items-center justify-center mb-2">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xs font-semibold text-foreground text-center">Sifat kafolati</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-2xl bg-muted/50 border border-border/50 transition-all hover:bg-muted">
            <div className="h-10 w-10 rounded-xl gradient-secondary flex items-center justify-center mb-2">
              <RotateCcw className="h-5 w-5 text-foreground" />
            </div>
            <span className="text-xs font-semibold text-foreground text-center">Qaytarish</span>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mb-8 animate-slide-up stagger-3" style={{ opacity: 0 }}>
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <span className="h-1 w-4 rounded-full gradient-primary" />
              O'xshash mahsulotlar
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
              {relatedProducts.map((relatedProduct, index) => (
                <button
                  key={relatedProduct.id}
                  onClick={() => handleRelatedProductClick(relatedProduct)}
                  className="flex-shrink-0 w-32 rounded-2xl bg-card shadow-card p-3 transition-all active:scale-95 hover:shadow-soft animate-scale-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex h-16 items-center justify-center mb-2 overflow-hidden bg-white rounded-lg">
                    {relatedProduct.image?.startsWith('http') || relatedProduct.image?.startsWith('/') ? (
                      <img src={relatedProduct.image} alt={relatedProduct.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-5xl">{relatedProduct.image || '🐾'}</span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-foreground line-clamp-2 mb-1">
                    {relatedProduct.name}
                  </p>
                  <p className="text-sm font-black gradient-text">
                    {formatPrice(relatedProduct.price)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 safe-bottom">
        <div className="bg-gradient-to-t from-background via-background to-transparent h-6" />
        <div className="glass-strong rounded-t-3xl p-4 shadow-soft border-t border-border/50">
          <div className="flex items-center gap-3">
            {/* Quantity selector */}
            {quantity > 0 && (
              <div className="flex items-center gap-2 rounded-2xl bg-muted p-1.5 animate-scale-in">
                <button
                  onClick={handleDecrement}
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-card shadow-sm transition-all active:scale-95 hover:bg-background"
                >
                  <Minus className="h-5 w-5 text-foreground" />
                </button>
                <span className="w-8 text-center text-lg font-black text-foreground">
                  {quantity}
                </span>
                <button
                  onClick={handleIncrement}
                  className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary shadow-button transition-all active:scale-95"
                >
                  <Plus className="h-5 w-5 text-primary-foreground" />
                </button>
              </div>
            )}

            {/* Add to cart button */}
            <button
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-3 rounded-2xl gradient-primary p-4 shadow-button transition-all hover:scale-[1.02] active:scale-[0.98] animate-pulse-glow"
            >
              <ShoppingCart className="h-5 w-5 text-primary-foreground" />
              <span className="font-bold text-primary-foreground">
                {quantity > 0 ? `Yana qo'shish` : `Savatga qo'shish`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {cart.length > 0 && <CartButton />}
    </div>
  );
};

export default ProductDetailPage;