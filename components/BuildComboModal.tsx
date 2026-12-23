"use client";

import { useState } from "react";
import { Check, Flame, Plus, Sparkles, X } from "lucide-react";
import {
  kitchenConfig,
  type KitchenMenuItem,
  type SpiceLevel,
} from "@/config/kitchen";
import { useCartHydrated } from "@/store/cart";
import { formatInr } from "@/lib/utils";

interface BuildComboModalProps {
  dishes: KitchenMenuItem[];
  onClose: () => void;
}

export function BuildComboModal({ dishes, onClose }: BuildComboModalProps) {
  const { addItem, openDrawer } = useCartHydrated();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>("Medium");
  const [note, setNote] = useState("");

  const toggleDish = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedDishes = dishes.filter(
    (d) => selectedIds.includes(d.id) && d.isAvailable
  );
  const comboTotal = selectedDishes.reduce((s, d) => s + d.priceInr, 0);

  const handleAddCombo = () => {
    if (selectedDishes.length === 0) return;
    for (const dish of selectedDishes) {
      addItem(dish, {
        spiceLevel,
        cookingNote: note.trim()
          ? `Custom Combo: ${note.trim()}`
          : "Part of Custom Combo",
      });
    }
    onClose();
    openDrawer();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Build Your Own Combo"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-parchment-border bg-cream shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4 border-b border-parchment-border bg-cream-card px-6 py-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-byadagi">
              <Sparkles className="h-3 w-3" />
              Custom Sunday Feast
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-semibold text-ink">
              Build Your Own Combo
            </h2>
            <p className="text-xs text-ink-muted">
              Pick the exact dishes you want together — we&apos;ll cook &amp; pack them fresh with ₹0 delivery.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close combo builder"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-parchment-border bg-cream text-ink hover:border-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink">
              1. Pick Your Dishes ({selectedDishes.length} selected)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {dishes
                .filter((d) => d.isAvailable)
                .map((dish) => {
                  const active = selectedIds.includes(dish.id);
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => toggleDish(dish.id)}
                      className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? "border-leaf bg-leaf-soft text-ink"
                          : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            active
                              ? "border-leaf bg-leaf text-cream"
                              : "border-parchment-strong"
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">
                            {dish.name}
                          </p>
                          <p className="truncate text-[10px] text-ink-subtle">
                            {dish.category}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-ink">
                        {formatInr(dish.priceInr)}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
              2. Overall Spice Level
            </p>
            <div className="grid grid-cols-3 gap-2">
              {kitchenConfig.customizations.spiceLevels.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpiceLevel(lvl)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border text-xs font-semibold ${
                    spiceLevel === lvl
                      ? "border-byadagi bg-byadagi text-cream"
                      : "border-parchment-border bg-cream-card text-ink-muted"
                  }`}
                >
                  <Flame className="h-3 w-3 fill-current" />
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="combo-note"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
            >
              3. Packing / Cooking Note (optional)
            </label>
            <input
              id="combo-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder='e.g. "pack together", "less oil", "kids portion"'
              className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream-card px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-parchment-border bg-cream-card px-6 py-4">
          <button
            type="button"
            disabled={selectedDishes.length === 0}
            onClick={handleAddCombo}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-byadagi px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {selectedDishes.length === 0
              ? "Select dishes to build your combo"
              : `Add ${selectedDishes.length} Custom Items • ${formatInr(comboTotal)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
