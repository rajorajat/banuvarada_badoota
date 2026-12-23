"use client";

import { useState } from "react";
import { Check, Flame, Plus, X } from "lucide-react";
import {
  kitchenConfig,
  type KitchenMenuItem,
  type SpiceLevel,
} from "@/config/kitchen";
import type { ItemCustomization } from "@/lib/supabase/types";
import { formatInr } from "@/lib/utils";

interface DishCustomizerModalProps {
  dish: KitchenMenuItem;
  onClose: () => void;
  onConfirm: (customization: ItemCustomization) => void;
}

export function DishCustomizerModal({
  dish,
  onClose,
  onConfirm,
}: DishCustomizerModalProps) {
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>(dish.spiceLevel);
  const [sideId, setSideId] = useState<string>("side-none");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [cookingNote, setCookingNote] = useState("");

  const selectedSide =
    kitchenConfig.customizations.sides.find((s) => s.id === sideId) ??
    kitchenConfig.customizations.sides[0];

  const selectedAddons = kitchenConfig.customizations.addons.filter((a) =>
    selectedAddonIds.includes(a.id)
  );

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalUnitPrice =
    dish.priceInr +
    selectedSide.priceInr +
    selectedAddons.reduce((s, a) => s + a.priceInr, 0);

  const handleAdd = () => {
    onConfirm({
      spiceLevel,
      sideId: selectedSide.id,
      sideLabel: selectedSide.label,
      sidePriceInr: selectedSide.priceInr,
      addons: selectedAddons,
      cookingNote: cookingNote.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${dish.name}`}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-parchment-border bg-cream shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-parchment-border bg-cream-card px-6 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-byadagi">
              Customize Your Order
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink">
              {dish.name}
            </h2>
            <p className="font-kannada text-xs text-byadagi/80">
              {dish.kannadaName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-parchment-border bg-cream text-ink hover:border-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Spice Preference */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink">
              1. Spice Level
            </p>
            <div className="grid grid-cols-3 gap-2">
              {kitchenConfig.customizations.spiceLevels.map((lvl) => {
                const active = spiceLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSpiceLevel(lvl)}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-byadagi bg-byadagi text-cream"
                        : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong"
                    }`}
                  >
                    <Flame className="h-3 w-3 fill-current" />
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side / Accompaniment */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink">
              2. Side / Accompaniment
            </p>
            <div className="space-y-2">
              {kitchenConfig.customizations.sides.map((side) => {
                const active = sideId === side.id;
                return (
                  <button
                    key={side.id}
                    type="button"
                    onClick={() => setSideId(side.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                      active
                        ? "border-ink bg-cream-warm text-ink"
                        : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong"
                    }`}
                  >
                    <span>{side.label}</span>
                    <span className={active ? "text-byadagi" : "text-ink-subtle"}>
                      {side.priceInr === 0 ? "Included" : `+${formatInr(side.priceInr)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add-ons */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink">
              3. Optional Add-Ons
            </p>
            <div className="space-y-2">
              {kitchenConfig.customizations.addons.map((addon) => {
                const active = selectedAddonIds.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                      active
                        ? "border-leaf bg-leaf-soft text-leaf"
                        : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          active
                            ? "border-leaf bg-leaf text-cream"
                            : "border-parchment-strong"
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </span>
                      {addon.label}
                    </span>
                    <span>+{formatInr(addon.priceInr)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cooking Note */}
          <div>
            <label
              htmlFor="custom-cooking-note"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
            >
              4. Custom Cooking Note
            </label>
            <input
              id="custom-cooking-note"
              type="text"
              maxLength={140}
              value={cookingNote}
              onChange={(e) => setCookingNote(e.target.value)}
              placeholder='e.g. "less oil", "no onion", "extra spicy", "kids portion"'
              className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream-card px-3.5 py-2 text-sm text-ink focus:border-turmeric focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Footer CTA */}
        <div className="border-t border-parchment-border bg-cream-card px-6 py-4">
          <button
            type="button"
            onClick={handleAdd}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-byadagi px-5 py-3 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark"
          >
            <Plus className="h-4 w-4" />
            Add to Order • {formatInr(totalUnitPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
