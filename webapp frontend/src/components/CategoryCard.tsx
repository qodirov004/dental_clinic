import { Category } from '@/lib/store';
import { hapticFeedback } from '@/lib/telegram';
import { ChevronRight } from 'lucide-react';

interface CategoryCardProps {
  category: Category;
  onClick: () => void;
}

const categoryGradients: Record<string, string> = {
  food: 'from-orange-400 to-amber-500',
  accessories: 'from-blue-400 to-cyan-500',
  toys: 'from-green-400 to-emerald-500',
  filler: 'from-amber-400 to-yellow-500',
  vitamins: 'from-pink-400 to-rose-500',
  clothes: 'from-purple-400 to-violet-500',
  other: 'from-slate-400 to-gray-500',
};

export const CategoryCard = ({ category, onClick }: CategoryCardProps) => {
  const handleClick = () => {
    hapticFeedback('light');
    onClick();
  };

  const gradient = categoryGradients[category.id] || 'from-blue-400 to-cyan-500';

  return (
    <button
      onClick={handleClick}
      className="group relative w-full overflow-hidden rounded-2xl bg-card p-4 shadow-card transition-all duration-300 hover:shadow-soft hover:scale-[1.02] active:scale-[0.98] card-3d"
    >
      {/* Background gradient blob */}
      <div className={`absolute -top-6 -right-6 h-20 w-20 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-xl transition-all duration-300 group-hover:opacity-40 group-hover:scale-150`} />
      
      {/* Icon container */}
      <div className={`relative mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
        <span className="text-3xl drop-shadow-sm">{category.icon}</span>
      </div>
      
      {/* Text */}
      <div className="relative flex items-center justify-between">
        <span className="text-sm font-bold text-foreground">{category.name}</span>
        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary" />
      </div>
    </button>
  );
};
