import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Upload, Check, Image, CreditCard, Info } from 'lucide-react';
import { Header } from '@/components/Header';
import { useStore, formatPrice } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';
import { toast } from 'sonner';

const CARD_NUMBER = '8600 1234 5678 9012';
const CARD_HOLDER = 'PET SHOP UZ';

const CardPaymentPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const getCartTotal = useStore((state) => state.getCartTotal);

  const total = getCartTotal() + 15000;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CARD_NUMBER.replace(/\s/g, ''));
      hapticFeedback('success');
      setCopied(true);
      toast.success('Karta raqami nusxalandi!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Nusxalab bo\'lmadi');
    }
  };

  const handleUploadClick = () => {
    hapticFeedback('light');
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setReceipt(event.target?.result as string);
        hapticFeedback('success');
        toast.success('Chek yuklandi!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirm = () => {
    if (!receipt) {
      hapticFeedback('error');
      toast.error('Iltimos, chek yuklang');
      return;
    }

    const message = "To'lov cheki yuborilsinmi?";
    const proceed = () => {
      hapticFeedback('success');
      toast.success("Muvaffaqiyatli yuborildi!");
      navigate('/success');
    };

    if (window.Telegram?.WebApp?.showConfirm) {
      window.Telegram.WebApp.showConfirm(message, (confirmed) => {
        if (confirmed) proceed();
      });
    } else {
      proceed();
    }
  };

  return (
    <div className="min-h-screen bg-background bg-paw-pattern pb-36">
      <Header title="Karta orqali to'lov" showBack icon="💳" />

      <main className="px-4 pt-6">
        {/* Card design */}
        <div className="mb-6 animate-slide-up">
          <div className="relative overflow-hidden rounded-3xl gradient-hero p-6 shadow-soft">
            {/* Card decorations */}
            <div className="absolute top-4 right-4 opacity-20">
              <CreditCard className="h-20 w-20 text-primary-foreground" />
            </div>
            <div className="absolute inset-0 animate-shimmer pointer-events-none" />

            <div className="relative">
              {/* Amount */}
              <div className="mb-6">
                <p className="text-xs uppercase tracking-wider text-primary-foreground/60 font-semibold mb-1">
                  To'lov summasi
                </p>
                <p className="text-4xl font-black text-primary-foreground">
                  {formatPrice(total)}
                </p>
              </div>

              {/* Card number */}
              <div className="mb-4">
                <p className="text-xs uppercase tracking-wider text-primary-foreground/60 font-semibold mb-2">
                  Karta raqami
                </p>
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-mono font-black tracking-widest text-primary-foreground">
                    {CARD_NUMBER}
                  </p>
                  <button
                    onClick={handleCopy}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all active:scale-90 ${copied
                        ? 'bg-success text-primary-foreground'
                        : 'bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30'
                      }`}
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Card holder */}
              <div>
                <p className="text-xs uppercase tracking-wider text-primary-foreground/60 font-semibold mb-1">
                  Karta egasi
                </p>
                <p className="text-lg font-bold text-primary-foreground">{CARD_HOLDER}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Receipt upload */}
        <div className="animate-slide-up stagger-1" style={{ opacity: 0 }}>
          <div className="glass rounded-3xl p-4 mb-4">
            <h3 className="mb-4 text-lg font-black text-foreground flex items-center gap-2">
              <span className="text-xl">📸</span> To'lov cheki
            </h3>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {receipt ? (
              <div className="relative rounded-2xl overflow-hidden">
                <img
                  src={receipt}
                  alt="To'lov cheki"
                  className="w-full object-cover max-h-60"
                />
                <button
                  onClick={handleUploadClick}
                  className="absolute bottom-3 right-3 flex items-center gap-2 rounded-xl glass px-4 py-2 text-sm font-bold text-foreground shadow-soft transition-all hover:scale-105"
                >
                  <Image className="h-4 w-4" />
                  O'zgartirish
                </button>
              </div>
            ) : (
              <button
                onClick={handleUploadClick}
                className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-8 transition-all hover:border-primary hover:bg-primary/10"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full gradient-primary shadow-button">
                  <Upload className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-foreground">Chek yuklash</p>
                  <p className="text-sm text-muted-foreground">Rasm tanlang</p>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Info note */}
        <div className="animate-slide-up stagger-2" style={{ opacity: 0 }}>
          <div className="rounded-2xl gradient-secondary p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-foreground mt-0.5" />
              <div>
                <p className="font-bold text-foreground">Eslatma</p>
                <p className="text-xs text-foreground/70">
                  To'lovni amalga oshirgandan so'ng, chek rasmini yuklang. Buyurtmangiz 24 soat ichida tasdiqlanadi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Submit button */}
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4 safe-bottom">
        <div className="bg-gradient-to-t from-background via-background to-transparent absolute inset-0 -top-8 pointer-events-none" />
        <button
          onClick={handleConfirm}
          disabled={!receipt}
          className={`relative w-full rounded-2xl p-4 font-black text-lg shadow-button transition-all ${receipt
              ? 'gradient-primary text-primary-foreground hover:scale-[1.02] active:scale-[0.98]'
              : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Check className="h-6 w-6" />
            Buyurtmani yuborish
          </div>
        </button>
      </div>
    </div>
  );
};

export default CardPaymentPage;
