import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Product {
  id: string | number;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  images?: string[];
  category: string | number;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Category {
  id: number | string;
  name: string;
  // Optional if backend doesn't send these immediately, or we map them
  icon?: string;
  color?: string;
}

interface StoreState {
  products: Product[];
  categories: Category[];
  cart: CartItem[];
  favorites: (string | number)[];
  selectedCategory: Category | null;
  setProducts: (products: Product[]) => void;
  setCategories: (categories: Category[]) => void;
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
      categories: [],
      cart: [],
      favorites: [],
      selectedCategory: null,
      setProducts: (products) => set({ products }),
      setCategories: (categories) => set({ categories }),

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
// Categories will be fetched from API
export const categories: Category[] = [];

// Products will be fetched from API
export const products: Product[] = [];

export const getProductsByCategory = (categoryId: string | number): Product[] => {
  // Use loose equality or string conversation to be safe, though strict works if both are numbers
  return useStore.getState().products.filter((product) => product.category.toString() === categoryId.toString());
};

export const getProductById = (id: string): Product | undefined => {
  return useStore.getState().products.find((product) => product.id.toString() === id.toString());
};

export const formatPrice = (price: number): string => {
  return price.toLocaleString('uz-UZ') + ' so\'m';
};

export const DELIVERY_PRICE = 15000;
