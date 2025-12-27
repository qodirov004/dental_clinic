import { useEffect } from 'react';
import { CheckCircle, Phone, Clock, PartyPopper } from 'lucide-react';
import { useStore } from '@/lib/store';
import { hapticFeedback, closeTelegramApp } from '@/lib/telegram';

const SuccessPage = () => {
  const clearCart = useStore((state) => state.clearCart);
  const setSelectedCategory = useStore((state) => state.setSelectedCategory);

  useEffect(() => {
    hapticFeedback('success');
    clearCart();
    setSelectedCategory(null);
  }, [clearCart, setSelectedCategory]);

  const handleClose = () => {
    hapticFeedback('medium');
    closeTelegramApp();
    window.location.href = '/';
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background bg-paw-pattern px-4">
      {/* Floating decorations */}
      <div className="fixed top-20 left-8 text-4xl animate-float opacity-60">🎉</div>
      <div className="fixed top-32 right-8 text-3xl animate-float-delayed opacity-60">🐾</div>
      <div className="fixed bottom-32 left-12 text-4xl animate-float opacity-50">🎊</div>
      <div className="fixed bottom-40 right-12 text-3xl animate-float-delayed opacity-50">✨</div>
      
      <div className="text-center max-w-sm">
        {/* Success icon */}
        <div className="mb-8 animate-check">
          <div className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full gradient-success shadow-lg">
            <div className="absolute inset-2 rounded-full bg-success/20 animate-ping" />
            <CheckCircle className="relative h-20 w-20 text-primary-foreground" strokeWidth={2.5} />
          </div>
        </div>
        
        {/* Confetti icon */}
        <div className="mb-4 animate-scale-in stagger-1" style={{ opacity: 0 }}>
          <PartyPopper className="mx-auto h-10 w-10 text-orange" />
        </div>
        
        {/* Title */}
        <h1 className="mb-3 text-2xl font-black text-foreground animate-slide-up stagger-2" style={{ opacity: 0 }}>
          Buyurtmangiz qabul qilindi!
        </h1>
        
        <p className="mb-2 text-muted-foreground animate-slide-up stagger-3" style={{ opacity: 0 }}>
          Tez orada operatorimiz siz bilan bog'lanadi
        </p>
        
        <p className="mb-8 text-sm text-muted-foreground animate-slide-up stagger-4" style={{ opacity: 0 }}>
          🐾 Pet Shop - Uy hayvonlari uchun eng yaxshi tanlov!
        </p>
        
        {/* Info cards */}
        <div className="space-y-3 animate-slide-up stagger-5" style={{ opacity: 0 }}>
          <div className="glass rounded-2xl p-4 transition-all hover:shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
                <Phone className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Aloqa uchun</p>
                <p className="font-bold text-foreground">+998 90 123 45 67</p>
              </div>
            </div>
          </div>
          
          <div className="glass rounded-2xl p-4 transition-all hover:shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-secondary">
                <Clock className="h-6 w-6 text-foreground" />
              </div>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Ish vaqti</p>
                <p className="font-bold text-foreground">09:00 - 21:00</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Close button */}
        <div className="mt-8 animate-slide-up stagger-6" style={{ opacity: 0 }}>
          <button 
            onClick={handleClose} 
            className="w-full rounded-2xl gradient-primary p-4 font-black text-lg text-primary-foreground shadow-button transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;
