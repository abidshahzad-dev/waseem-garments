'use client';

import { track } from '@/lib/analytics-client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CartLine, WishlistItem } from '@/lib/types';

/**
 * Cart and wishlist live in the shopper's browser (localStorage), so no account is needed.
 * Prices are checked again on the server when the order is placed.
 */

interface Toast {
  id: number;
  text: string;
}

interface StoreState {
  ready: boolean;
  cart: CartLine[];
  wishlist: WishlistItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (line: CartLine) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (item: WishlistItem) => void;
  isWishlisted: (productId: string) => boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  toasts: Toast[];
  notify: (text: string) => void;
}

const StoreContext = createContext<StoreState | null>(null);
const CART_KEY = 'wg-cart-v1';
const WISHLIST_KEY = 'wg-wishlist-v1';

function readStorage<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    setCart(readStorage<CartLine>(CART_KEY));
    setWishlist(readStorage<WishlistItem>(WISHLIST_KEY));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist, ready]);

  const notify = useCallback((text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const addToCart = useCallback((line: CartLine) => {
    track('add_to_cart', { product_slug: line.slug, label: `${line.color} / ${line.size}`, value: line.price * line.quantity });
    setCart((current) => {
      const existing = current.find((l) => l.variantId === line.variantId);
      if (existing) {
        return current.map((l) =>
          l.variantId === line.variantId
            ? { ...l, quantity: Math.min(l.quantity + line.quantity, line.maxStock), maxStock: line.maxStock, price: line.price }
            : l,
        );
      }
      return [...current, { ...line, quantity: Math.min(line.quantity, line.maxStock) }];
    });
    setCartOpen(true);
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setCart((current) =>
      current
        .map((l) => (l.variantId === variantId ? { ...l, quantity: Math.max(0, Math.min(quantity, l.maxStock)) } : l))
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((variantId: string) => {
    setCart((current) => current.filter((l) => l.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (item: WishlistItem) => {
      const exists = wishlist.some((w) => w.productId === item.productId);
      notify(exists ? 'Removed from your wishlist' : 'Saved to your wishlist ♥');
      setWishlist((current) =>
        exists ? current.filter((w) => w.productId !== item.productId) : [item, ...current.filter((w) => w.productId !== item.productId)],
      );
    },
    [notify, wishlist],
  );

  const isWishlisted = useCallback((productId: string) => wishlist.some((w) => w.productId === productId), [wishlist]);

  const value = useMemo<StoreState>(
    () => ({
      ready,
      cart,
      wishlist,
      cartCount: cart.reduce((n, l) => n + l.quantity, 0),
      cartSubtotal: cart.reduce((n, l) => n + l.quantity * l.price, 0),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      cartOpen,
      setCartOpen,
      toasts,
      notify,
    }),
    [ready, cart, wishlist, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, isWishlisted, cartOpen, toasts, notify],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
