'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CartItem, StoreSettingsDTO } from '../lib/types';

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  isSearchOpen: boolean;
  settings: StoreSettingsDTO | null;
  totalCount: number;
  subtotal: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (item: CartItem, openCart?: boolean) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  refreshSettings: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'almadina_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [settings, setSettings] = useState<StoreSettingsDTO | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
      }
    } catch {
      // keep existing settings on transient failure
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
      await refreshSettings();
    };
    void init();
    return () => {
      active = false;
    };
  }, [refreshSettings]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((newItem: CartItem, openCart = true) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === newItem.productId);
      if (idx >= 0) {
        const next = [...prev];
        const combined = Math.round((next[idx].quantity + newItem.quantity) * 10) / 10;
        next[idx] = { ...next[idx], quantity: combined };
        return next;
      }
      return [...prev, newItem];
    });
    if (openCart) {
      setIsDrawerOpen(true);
    }
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.round(quantity * 10) / 10 }
          : i
      );
    });
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(() => items.length, [items]);
  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + Math.round(item.pricePerUnit * item.quantity),
        0
      ),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isDrawerOpen,
      isSearchOpen,
      settings,
      totalCount,
      subtotal,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshSettings,
    }),
    [
      items,
      isDrawerOpen,
      isSearchOpen,
      settings,
      totalCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      refreshSettings,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
