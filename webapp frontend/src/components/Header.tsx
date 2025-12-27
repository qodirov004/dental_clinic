import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { hapticFeedback } from '@/lib/telegram';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  icon?: string;
}

export const Header = ({ title, showBack = false, icon }: HeaderProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    hapticFeedback('light');
    navigate(-1);
  };

  return (
    <header className="sticky top-0 z-50 gradient-hero px-4 py-4 shadow-soft">
      {/* Shimmer effect */}
      <div className="absolute inset-0 animate-shimmer pointer-events-none opacity-50" />
      
      <div className="relative flex items-center gap-3">
        {showBack && (
          <button
            onClick={handleBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/20 backdrop-blur-sm text-primary-foreground transition-all hover:bg-primary-foreground/30 active:scale-95"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        {icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/20 backdrop-blur-sm animate-float">
            <span className="text-xl">{icon}</span>
          </div>
        )}
        <h1 className="text-xl font-black text-primary-foreground tracking-tight">{title}</h1>
      </div>
    </header>
  );
};
