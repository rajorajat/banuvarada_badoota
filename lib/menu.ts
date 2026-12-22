"use client";

import { useCallback, useEffect, useState } from "react";
import { kitchenConfig, type KitchenMenuItem } from "@/config/kitchen";

const LOCAL_MENU_KEY = "banuvarada-badoota-menu-overrides-v1";
const MENU_UPDATED_EVENT = "banuvarada-menu-updated";

export function slugifyDishName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function readLocalMenuItems(): KitchenMenuItem[] {
  if (typeof window === "undefined") {
    return kitchenConfig.menuItems;
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_MENU_KEY);
    if (!raw) return kitchenConfig.menuItems;
    const parsed = JSON.parse(raw) as KitchenMenuItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return kitchenConfig.menuItems;
    }
    return parsed;
  } catch {
    return kitchenConfig.menuItems;
  }
}

export function writeLocalMenuItems(items: KitchenMenuItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_MENU_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(MENU_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetLocalMenuItems() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOCAL_MENU_KEY);
  window.dispatchEvent(new Event(MENU_UPDATED_EVENT));
}

export function notifyMenuUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(MENU_UPDATED_EVENT));
  }
}

export function useKitchenMenu() {
  const [dishes, setDishes] = useState<KitchenMenuItem[]>(
    kitchenConfig.menuItems
  );
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"config" | "local" | "mongodb">(
    "config"
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          items?: KitchenMenuItem[];
          source?: "mongodb" | "config";
        };
        if (data.source === "mongodb" && Array.isArray(data.items) && data.items.length > 0) {
          setDishes(data.items);
          setSource("mongodb");
          return;
        }
      }
    } catch {
      // Fallback to local preview overrides
    } finally {
      setLoading(false);
    }

    const localItems = readLocalMenuItems();
    setDishes(localItems);
    setSource(
      typeof window !== "undefined" &&
        window.localStorage.getItem(LOCAL_MENU_KEY)
        ? "local"
        : "config"
    );
  }, []);

  useEffect(() => {
    refresh();
    const onMenuUpdated = () => refresh();
    window.addEventListener(MENU_UPDATED_EVENT, onMenuUpdated);
    return () => window.removeEventListener(MENU_UPDATED_EVENT, onMenuUpdated);
  }, [refresh]);

  return { dishes, loading, source, refresh };
}
