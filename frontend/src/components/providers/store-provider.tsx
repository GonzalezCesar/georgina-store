'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { trackEvent } from '@/lib/api';
import { clamp } from '@/lib/utils';
import type { CartItem, FavoriteItem, Product } from '@/lib/types';
import { useToast } from './toast-provider';

const CART_KEY = 'georgina_cart_v1';
const FAVORITES_KEY = 'georgina_favorites_v1';

type StoreContextValue = {
  cart: CartItem[];
  favorites: FavoriteItem[];
  cartCount: number;
  favoritesCount: number;
  searchQuery: string;
  isCartOpen: boolean;
  isFavoritesOpen: boolean;
  selectedProduct: Product | null;
  setSearchQuery: (value: string) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (product: Product) => void;
  removeFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  openProduct: (product: Product) => void;
  closeProduct: () => void;
  openCart: () => void;
  closeCart: () => void;
  openFavorites: () => void;
  closeFavorites: () => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function cartItemFromProduct(product: Product, quantity: number): CartItem {
  return {
    productId: product.id,
    title: product.title,
    price: product.price,
    imageUrl: product.images[0]?.url ?? null,
    categoryId: product.categoryId,
    categoryName: product.category.name,
    stock: product.stock,
    quantity,
  };
}

function favoriteFromProduct(product: Product): FavoriteItem {
  return {
    productId: product.id,
    title: product.title,
    price: product.price,
    imageUrl: product.images[0]?.url ?? null,
    categoryId: product.categoryId,
    categoryName: product.category.name,
    stock: product.stock,
    slug: product.slug,
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(readJson<CartItem[]>(CART_KEY, []));
    setFavorites(readJson<FavoriteItem[]>(FAVORITES_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites, hydrated]);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (product.stock <= 0 || !product.inStock) {
        toast('Este producto está agotado por ahora', 'error');
        return;
      }

      setCart((current) => {
        const existing = current.find((item) => item.productId === product.id);
        if (existing) {
          return current.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: clamp(item.quantity + quantity, 1, product.stock) }
              : item,
          );
        }
        return [...current, cartItemFromProduct(product, clamp(quantity, 1, product.stock))];
      });

      void trackEvent({
        type: 'ADD_TO_CART',
        productId: product.id,
        categoryId: product.categoryId,
      });
      toast('Producto añadido al carrito');
    },
    [toast],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: clamp(quantity, 1, Math.max(item.stock, 1)) }
          : item,
      ),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorite = useCallback(
    (product: Product) => {
      setFavorites((current) => {
        const exists = current.some((item) => item.productId === product.id);
        if (exists) {
          toast('Producto eliminado de favoritos', 'info');
          return current.filter((item) => item.productId !== product.id);
        }

        void trackEvent({
          type: 'FAVORITE',
          productId: product.id,
          categoryId: product.categoryId,
        });
        toast('Producto guardado en favoritos');
        return [...current, favoriteFromProduct(product)];
      });
    },
    [toast],
  );

  const removeFavorite = useCallback((productId: string) => {
    setFavorites((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const openProduct = useCallback((product: Product) => {
    setSelectedProduct(product);
    void trackEvent({
      type: 'VIEW_PRODUCT',
      productId: product.id,
      categoryId: product.categoryId,
    });
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      favorites,
      cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      favoritesCount: favorites.length,
      searchQuery,
      isCartOpen,
      isFavoritesOpen,
      selectedProduct,
      setSearchQuery,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      removeFavorite,
      isFavorite: (productId: string) =>
        favorites.some((item) => item.productId === productId),
      openProduct,
      closeProduct: () => setSelectedProduct(null),
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openFavorites: () => setIsFavoritesOpen(true),
      closeFavorites: () => setIsFavoritesOpen(false),
    }),
    [
      cart,
      favorites,
      searchQuery,
      isCartOpen,
      isFavoritesOpen,
      selectedProduct,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      removeFavorite,
      openProduct,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore debe usarse dentro de StoreProvider');
  return context;
}
