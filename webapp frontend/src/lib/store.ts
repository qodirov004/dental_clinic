import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: string | number;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  category: string;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface StoreState {
  products: Product[];
  cart: CartItem[];
  favorites: (string | number)[];
  selectedCategory: Category | null;
  setProducts: (products: Product[]) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string | number) => void;
  updateQuantity: (productId: string | number, quantity: number) => void;
  clearCart: () => void;
  setSelectedCategory: (category: Category | null) => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  toggleFavorite: (productId: string | number) => void;
  isFavorite: (productId: string | number) => boolean;
  getFavoriteProducts: () => Product[];
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: [],
      cart: [],
      favorites: [],
      selectedCategory: null,
      setProducts: (products) => set({ products }),

      addToCart: (product) => {
        set((state) => {
          const existingItem = state.cart.find((item) => item.id === product.id);
          if (existingItem) {
            return {
              cart: state.cart.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return { cart: [...state.cart, { ...product, quantity: 1 }] };
        });
      },

      removeFromCart: (productId) => {
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === productId ? { ...item, quantity } : item
          ),
        }));
      },

      clearCart: () => set({ cart: [] }),

      setSelectedCategory: (category) => set({ selectedCategory: category }),

      getCartTotal: () => {
        return get().cart.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      getCartCount: () => {
        return get().cart.reduce((count, item) => count + item.quantity, 0);
      },

      toggleFavorite: (productId) => {
        set((state) => {
          const isFav = state.favorites.some(id => id.toString() === productId.toString());
          return {
            favorites: isFav
              ? state.favorites.filter((id) => id.toString() !== productId.toString())
              : [...state.favorites, productId],
          };
        });
      },

      isFavorite: (productId) => {
        return get().favorites.some(id => id.toString() === productId.toString());
      },

      getFavoriteProducts: () => {
        const favoriteIds = get().favorites;
        return get().products.filter((p) => favoriteIds.some(fid => fid.toString() === p.id.toString()));
      },
    }),
    {
      name: 'pet-shop-storage',
      partialize: (state) => ({ cart: state.cart, favorites: state.favorites }),
    }
  )
);

// Sample data
export const categories: Category[] = [
  { id: 'food', name: 'Oziq-ovqat', icon: '🍖', color: 'from-orange-400 to-amber-500' },
  { id: 'accessories', name: 'Aksessuarlar', icon: '🦴', color: 'from-primary to-cyan' },
  { id: 'toys', name: "O'yinchoqlar", icon: '🎾', color: 'from-success to-emerald-400' },
  { id: 'filler', name: 'Napolnitel', icon: '🧱', color: 'from-amber-500 to-orange-500' },
  { id: 'vitamins', name: 'Vitaminlar', icon: '💊', color: 'from-pink to-secondary' },
  { id: 'clothes', name: 'Kiyimlar', icon: '👕', color: 'from-accent to-purple' },
  { id: 'other', name: 'Boshqalar', icon: '📦', color: 'from-gray-400 to-gray-600' },
];

export const products: Product[] = [
  // Food
  { id: 'f1', name: 'Royal Canin Adult', price: 185000, oldPrice: 220000, image: '🐕', images: ['🐕', '🍖', '📦'], category: 'food', description: 'Premium sifatli it ovqati. Barcha kerakli vitaminlar va minerallar bilan boyitilgan.' },
  { id: 'f2', name: 'Whiskas Classic', price: 45000, oldPrice: 55000, image: '🐱', images: ['🐱', '🐟', '📦'], category: 'food', description: 'Mushuklar uchun klassik ovqat. Tabiiy ingredientlardan tayyorlangan.' },
  { id: 'f3', name: 'Pedigree Dentastix', price: 32000, oldPrice: 40000, image: '🦴', images: ['🦴', '🐕', '✨'], category: 'food', description: 'Tish tozalash uchun maxsus tayyorlangan taomlar.' },
  { id: 'f4', name: 'Felix Sensations', price: 8500, oldPrice: 12000, image: '🐟', images: ['🐟', '🐱', '🍽️'], category: 'food', description: 'Mushuklar uchun mazali va foydali ovqat.' },
  { id: 'f5', name: 'Chappi Premium', price: 125000, oldPrice: 150000, image: '🍖', images: ['🍖', '🐕', '💪'], category: 'food', description: 'Katta zotli itlar uchun maxsus tayyorlangan premium ovqat.' },

  // Accessories
  { id: 'a1', name: 'Premium Tasma', price: 75000, oldPrice: 95000, image: '🎀', images: ['🎀', '🐕', '⭐'], category: 'accessories', description: 'Yuqori sifatli charm tasma, chidamli va chiroyli.' },
  { id: 'a2', name: 'Avtomatik Tasma 5m', price: 120000, oldPrice: 150000, image: '📏', images: ['📏', '🐕', '🔄'], category: 'accessories', description: '5 metrlik avtomatik tasma, bir tugma bilan boshqariladi.' },
  { id: 'a3', name: "It bo'yinbog'i", price: 35000, oldPrice: 45000, image: '⭕', images: ['⭕', '🐕', '💎'], category: 'accessories', description: 'Zamonaviy dizayndagi bo\'yinbog\'i.' },
  { id: 'a4', name: 'Mushuk eshigi', price: 95000, oldPrice: 120000, image: '🚪', images: ['🚪', '🐱', '🏠'], category: 'accessories', description: 'Mushuklar uchun maxsus eshik, o\'rnatish oson.' },

  // Toys
  { id: 't1', name: 'Rezina suyak', price: 15000, oldPrice: 20000, image: '🦴', images: ['🦴', '🐕', '🎮'], category: 'toys', description: 'Mustahkam rezinadan yasalgan o\'yinchoq suyak.' },
  { id: 't2', name: 'Tennis to\'p (3ta)', price: 25000, oldPrice: 35000, image: '🎾', images: ['🎾', '🐕', '🏃'], category: 'toys', description: '3 ta tennis to\'p, itlar uchun eng yaxshi o\'yinchoq.' },
  { id: 't3', name: 'Mushuk tirnog\'i', price: 85000, oldPrice: 100000, image: '🐾', images: ['🐾', '🐱', '🪵'], category: 'toys', description: 'Mushuklar uchun tirnoq charxlovchi yog\'och.' },
  { id: 't4', name: 'Qush uchun qo\'ng\'iroq', price: 18000, oldPrice: 25000, image: '🔔', images: ['🔔', '🐦', '🎵'], category: 'toys', description: 'Qushlar uchun qo\'ng\'iroqli o\'yinchoq.' },

  // Filler
  { id: 'n1', name: 'Cat\'s Best Original', price: 95000, oldPrice: 115000, image: '🌲', images: ['🌲', '🐱', '♻️'], category: 'filler', description: 'Ekologik toza, yog\'ochdan tayyorlangan napolnitel.' },
  { id: 'n2', name: 'Silikat napolnitel', price: 45000, oldPrice: 55000, image: '💎', images: ['💎', '🐱', '✨'], category: 'filler', description: 'Silikat kristallaridan tayyorlangan, hidni yaxshi yutadi.' },
  { id: 'n3', name: 'Bentonit 10kg', price: 55000, oldPrice: 70000, image: '🧱', images: ['🧱', '🐱', '📦'], category: 'filler', description: '10 kg bentonit napolnitel, tejamkor va samarali.' },

  // Vitamins
  { id: 'v1', name: 'Excel Glucosamine', price: 165000, oldPrice: 200000, image: '💊', images: ['💊', '🐕', '💪'], category: 'vitamins', description: 'Bo\'g\'imlar salomatligi uchun glyukozamin.' },
  { id: 'v2', name: 'Beaphar Kitty\'s', price: 48000, oldPrice: 60000, image: '🐱', images: ['🐱', '💊', '❤️'], category: 'vitamins', description: 'Mushuklar uchun multivitamin tabletkalari.' },
  { id: 'v3', name: 'Canvit Junior', price: 125000, oldPrice: 150000, image: '🐕', images: ['🐕', '💊', '🌟'], category: 'vitamins', description: 'Yosh itlar uchun maxsus vitaminlar.' },

  // Clothes
  { id: 'c1', name: 'Qishki kurtka (S)', price: 145000, oldPrice: 180000, image: '🧥', images: ['🧥', '🐕', '❄️'], category: 'clothes', description: 'Kichik itlar uchun issiq qishki kurtka.' },
  { id: 'c2', name: 'Yomg\'ir plashi', price: 85000, oldPrice: 100000, image: '☔', images: ['☔', '🐕', '💧'], category: 'clothes', description: 'Suv o\'tkazmaydigan yomg\'ir plashi.' },
  { id: 'c3', name: 'Sport kostyum', price: 110000, oldPrice: 135000, image: '👕', images: ['👕', '🐕', '🏃'], category: 'clothes', description: 'Faol itlar uchun qulay sport kostyum.' },

  // Other
  { id: 'o1', name: 'Tashuvchi sumka', price: 195000, oldPrice: 240000, image: '👜', images: ['👜', '🐱', '✈️'], category: 'other', description: 'Sayohat uchun qulay va xavfsiz tashuvchi sumka.' },
  { id: 'o2', name: 'Akvariumuchun filtr', price: 75000, oldPrice: 95000, image: '🐠', images: ['🐠', '💧', '🔄'], category: 'other', description: 'Akvarium suvini tozalash uchun filtr.' },
  { id: 'o3', name: 'Qafas (kichik)', price: 245000, oldPrice: 300000, image: '🐦', images: ['🐦', '🏠', '🌿'], category: 'other', description: 'Qushlar uchun keng va qulay qafas.' },
];

export const getProductsByCategory = (categoryId: string): Product[] => {
  return useStore.getState().products.filter((product) => product.category === categoryId);
};

export const getProductById = (id: string): Product | undefined => {
  return useStore.getState().products.find((product) => product.id.toString() === id.toString());
};

export const formatPrice = (price: number): string => {
  return price.toLocaleString('uz-UZ') + ' so\'m';
};

export const DELIVERY_PRICE = 15000;
