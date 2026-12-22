"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { KitchenMenuItem } from "@/config/kitchen";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  kannadaName: string;
  priceInr: number;
  aggregatorPriceInr: number;
  spiceLevel: KitchenMenuItem["spiceLevel"];
  visualStyle: KitchenMenuItem["visualStyle"];
  imageUrl?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (dish: KitchenMenuItem) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set({ isDrawerOpen: !get().isDrawerOpen }),
      addItem: (dish) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === dish.id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === dish.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                id: dish.id,
                slug: dish.slug,
                name: dish.name,
                kannadaName: dish.kannadaName,
                priceInr: dish.priceInr,
                aggregatorPriceInr: dish.aggregatorPriceInr,
                spiceLevel: dish.spiceLevel,
                visualStyle: dish.visualStyle,
                imageUrl: dish.imageUrl,
                quantity: 1,
              },
            ],
          };
        }),
      increment: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item
          ),
        })),
      decrement: (id) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id ? { ...item, quantity: item.quantity - 1 } : item
            )
            .filter((item) => item.quantity > 0),
        })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "banuvarada-badoota-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

/**
 * SSR-safe hook preventing hydration mismatch for persisted cart state.
 */
export function useCartHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const store = useCartStore();
  const items = hydrated ? store.items : [];
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalInr = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );

  return {
    ...store,
    hydrated,
    items,
    totalCount,
    subtotalInr,
  };
}
