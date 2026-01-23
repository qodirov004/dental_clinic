import { useNavigate } from 'react-router-dom';
import { CreditCard, Banknote, Shield, Sparkles } from 'lucide-react';
import { Header } from '@/components/Header';
import { hapticFeedback } from '@/lib/telegram';

const PaymentPage = () => {
  const navigate = useNavigate();

  const handleCardPayment = () => {
    hapticFeedback('medium');
    navigate('/card-payment');
  };

  const handleCashPayment = () => {
    hapticFeedback('success');
    navigate('/success');
  };

  return (
    <div className="min-h-screen bg-background bg-paw-pattern">
      <Header title="To'lov usuli" showBack icon="💳" />

      <main className="px-4 pt-6">
        <div className="mb-6 text-center animate-fade-in">
          <h2 className="text-xl font-black text-foreground mb-2">
            To'lov usulini tanlang
          </h2>
          <p className="text-sm text-muted-foreground">
            Qulay usulni tanlang va buyurtmani yakunlang
          </p>
        </div>

        <div className="space-y-4">
          {/* Card Payment */}
          <button
            onClick={handleCardPayment}
            className="group w-full animate-slide-up overflow-hidden rounded-3xl gradient-primary p-5 text-left shadow-button transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <div className="absolute inset-0 animate-shimmer pointer-events-none" />
            <div className="relative flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:rotate-3">
                <CreditCard className="h-8 w-8 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">💳</span>
                  <h3 className="text-lg font-black text-primary-foreground">
                    Karta orqali
                  </h3>
                </div>
                <p className="text-sm text-primary-foreground/80 font-medium">
                  Plastik karta yoki bank o'tkazmasi
                </p>
              </div>
              <Sparkles className="h-6 w-6 text-primary-foreground/60 animate-pulse" />
            </div>
          </button>

          {/* Click Payment */}
          <button
            onClick={() => { hapticFeedback('medium'); navigate('/success'); }}
            className="group w-full animate-slide-up stagger-1 overflow-hidden rounded-3xl bg-[#00AEEF] p-5 text-left shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ opacity: 0 }}
          >
            <div className="relative flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:rotate-3">
                <span className="text-3xl font-black text-white">C</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-black text-white">
                    Click
                  </h3>
                </div>
                <p className="text-sm text-white/80 font-medium">
                  Click Up ilovasi orqali to'lov
                </p>
              </div>
            </div>
          </button>

          {/* Payme Payment */}
          <button
            onClick={() => { hapticFeedback('medium'); navigate('/success'); }}
            className="group w-full animate-slide-up stagger-2 overflow-hidden rounded-3xl bg-[#33CCCC] p-5 text-left shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ opacity: 0 }}
          >
            <div className="relative flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:-rotate-3">
                <span className="text-3xl font-black text-white">P</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-black text-white">
                    Payme
                  </h3>
                </div>
                <p className="text-sm text-white/80 font-medium">
                  Payme ilovasi orqali to'lov
                </p>
              </div>
            </div>
          </button>

          {/* Cash Payment */}
          <button
            onClick={handleCashPayment}
            className="group w-full animate-slide-up stagger-3 overflow-hidden rounded-3xl gradient-success p-5 text-left shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ opacity: 0 }}
          >
            <div className="relative flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-foreground/20 backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:-rotate-3">
                <Banknote className="h-8 w-8 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">💵</span>
                  <h3 className="text-lg font-black text-primary-foreground">
                    Naqd pul
                  </h3>
                </div>
                <p className="text-sm text-primary-foreground/80 font-medium">
                  Yetkazib berishda to'lash
                </p>
              </div>
            </div>
          </button>
        </div>

        {/* Security badge */}
        <div className="mt-8 animate-slide-up stagger-4" style={{ opacity: 0 }}>
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="font-bold text-foreground">Xavfsiz to'lov</p>
                <p className="text-xs text-muted-foreground">
                  Barcha to'lovlar shifrlangan va xavfsiz
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PaymentPage;
