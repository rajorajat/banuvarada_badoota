"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { KitchenMenuItem } from "@/config/kitchen";
import type { ItemCustomization } from "@/lib/supabase/types";

export interface CartItem {
  /** Unique key per dish + customization combo */
  cartKey: string;
  id: string;
  slug: string;
  name: string;
  kannadaName: string;
  basePriceInr: number;
  priceInr: number; // base + side + addons
  aggregatorPriceInr: number;
  spiceLevel: KitchenMenuItem["spiceLevel"];
  visualStyle: KitchenMenuItem["visualStyle"];
  imageUrl?: string;
  customization?: ItemCustomization;
  quantity: number;
}

export function buildCustomizationKey(
  dishId: string,
  customization?: ItemCustomization
): string {
  if (!customization) return dishId;
  const addonIds = (customization.addons ?? [])
    .map((a) => a.id)
    .sort()
    .join(",");
  return [
    dishId,
    customization.spiceLevel ?? "",
    customization.sideId ?? "",
    addonIds,
    (customization.cookingNote ?? "").trim().toLowerCase(),
  ].join("|");
}

export function formatCustomizationSummary(c?: ItemCustomization): string {
  if (!c) return "";
  const parts: string[] = [];
  if (c.spiceLevel) parts.push(`${c.spiceLevel} spice`);
  if (c.sideLabel && c.sideId !== "side-none") parts.push(`Side: ${c.sideLabel}`);
  if (c.addons && c.addons.length > 0) {
    parts.push(`Add: ${c.addons.map((a) => a.label).join(", ")}`);
  }
  if (c.cookingNote?.trim()) parts.push(`Note: "${c.cookingNote.trim()}"`);
  return parts.join(" • ");
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (dish: KitchenMenuItem, customization?: ItemCustomization) => void;
  increment: (cartKey: string) => void;
  decrement: (cartKey: string) => void;
  removeItem: (cartKey: string) => void;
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
      addItem: (dish, customization) =>
        set((state) => {
          const cartKey = buildCustomizationKey(dish.id, customization);
          const extraSide = customization?.sidePriceInr ?? 0;
          const extraAddons = (customization?.addons ?? []).reduce(
            (s, a) => s + a.priceInr,
            0
          );
          const unitPrice = dish.priceInr + extraSide + extraAddons;
          const existing = state.items.find((item) => item.cartKey === cartKey);

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.cartKey === cartKey
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                cartKey,
                id: dish.id,
                slug: dish.slug,
                name: dish.name,
                kannadaName: dish.kannadaName,
                basePriceInr: dish.priceInr,
                priceInr: unitPrice,
                aggregatorPriceInr: dish.aggregatorPriceInr + extraSide + extraAddons,
                spiceLevel: dish.spiceLevel,
                visualStyle: dish.visualStyle,
                imageUrl: dish.imageUrl,
                customization,
                quantity: 1,
              },
            ],
          };
        }),
      increment: (cartKey) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.cartKey === cartKey
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        })),
      decrement: (cartKey) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.cartKey === cartKey
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),
      removeItem: (cartKey) =>
        set((state) => ({
          items: state.items.filter((item) => item.cartKey !== cartKey),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "banuvarada-badoota-cart-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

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
