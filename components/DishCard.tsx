"use client";

import { useState } from "react";
import { Flame, Minus, Plus, SlidersHorizontal } from "lucide-react";
import type { KitchenMenuItem } from "@/config/kitchen";
import { useCartHydrated } from "@/store/cart";
import { formatInr } from "@/lib/utils";
import { DishVisual } from "./DishVisual";
import { DishCustomizerModal } from "./DishCustomizerModal";

interface DishCardProps {
  dish: KitchenMenuItem;
}

const SPICE_META = {
  Mild: {
    flames: 1,
    text: "Mild",
    badgeClass: "text-leaf bg-leaf-soft border-leaf/20",
  },
  Medium: {
    flames: 2,
    text: "Medium",
    badgeClass: "text-turmeric-dark bg-turmeric-soft border-turmeric/25",
  },
  "Byadagi Fiery": {
    flames: 3,
    text: "Byadagi Fiery",
    badgeClass: "text-byadagi bg-byadagi-soft border-byadagi/20",
  },
} as const;

export function DishCard({ dish }: DishCardProps) {
  const { items, addItem, increment, decrement, openDrawer } = useCartHydrated();
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const matchingEntries = items.filter((item) => item.id === dish.id);
  const totalDishQty = matchingEntries.reduce((s, e) => s + e.quantity, 0);
  const plainEntry = items.find((item) => item.cartKey === dish.id);
  const spice = SPICE_META[dish.spiceLevel];
  const saving = Math.max(0, dish.aggregatorPriceInr - dish.priceInr);

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-parchment-border bg-cream-card transition-all duration-300 hover:border-parchment-strong hover:shadow-editorial">
        <div className="relative">
          <DishVisual
            name={dish.name}
            kannadaName={dish.kannadaName}
            plateNo={dish.plateNo}
            visualStyle={dish.visualStyle}
            imageUrl={dish.imageUrl}
          />

          <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
            {dish.isSignature && (
              <span className="rounded-full bg-byadagi px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream shadow-sm">
                House Signature
              </span>
            )}
            <span className="rounded-full border border-cream/25 bg-ink/65 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-cream backdrop-blur-sm">
              {dish.prepBadge}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${spice.badgeClass}`}
            >
              <span className="inline-flex items-center">
                {Array.from({ length: spice.flames }).map((_, idx) => (
                  <Flame key={idx} className="h-3 w-3 fill-current" />
                ))}
              </span>
              {spice.text}
            </span>

            <span className="text-[11px] font-medium text-ink-subtle">
              {dish.serves}
            </span>
          </div>

          <h3 className="font-serif text-xl font-semibold leading-snug tracking-tight text-ink">
            {dish.name}
          </h3>
          <p className="mt-0.5 font-kannada text-xs font-medium text-byadagi/80">
            {dish.kannadaName}
          </p>

          <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-muted">
            {dish.description}
          </p>

          {/* Price + Action Row */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-parchment-border pt-4">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-sans text-xl font-bold tracking-tight text-ink">
                  {formatInr(dish.priceInr)}
                </span>
                {saving > 0 && (
                  <span className="text-xs text-ink-subtle line-through">
                    {formatInr(dish.aggregatorPriceInr)}
                  </span>
                )}
              </div>
              {saving > 0 && (
                <span className="text-[11px] font-medium text-leaf">
                  Save {formatInr(saving)} direct
                </span>
              )}
            </div>

            {!dish.isAvailable ? (
              <span className="rounded-full border border-parchment-strong px-3.5 py-2 text-xs font-semibold text-ink-subtle">
                Sold Out
              </span>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCustomizerOpen(true)}
                  aria-label={`Customize ${dish.name}`}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-parchment-strong bg-cream px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-byadagi hover:text-byadagi"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  Customize
                </button>

                {totalDishQty === 0 ? (
                  <button
                    type="button"
                    onClick={() => addItem(dish)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-ink bg-ink px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:border-byadagi hover:bg-byadagi"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                ) : plainEntry ? (
                  <div className="inline-flex items-center gap-1 rounded-full border border-byadagi/30 bg-byadagi-soft p-1">
                    <button
                      type="button"
                      aria-label={`Remove one ${dish.name}`}
                      onClick={() => decrement(plainEntry.cartKey)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-card text-ink hover:bg-cream-warm"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={openDrawer}
                      title="View cart"
                      className="min-w-[1.5rem] px-1 text-center font-sans text-sm font-bold text-byadagi"
                    >
                      {totalDishQty}
                    </button>
                    <button
                      type="button"
                      aria-label={`Add one more ${dish.name}`}
                      onClick={() => increment(plainEntry.cartKey)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-byadagi text-cream hover:bg-byadagi-dark"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openDrawer}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-byadagi px-3.5 py-1.5 text-xs font-bold text-cream"
                  >
                    {totalDishQty} in box
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </article>

      {customizerOpen && (
        <DishCustomizerModal
          dish={dish}
          onClose={() => setCustomizerOpen(false)}
          onConfirm={(customization) => {
            addItem(dish, customization);
          }}
        />
      )}
    </>
  );
}
