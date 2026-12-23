"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Flame, Search, Sparkles } from "lucide-react";
import {
  kitchenConfig,
  type KitchenMenuItem,
  type SpiceLevel,
} from "@/config/kitchen";
import { useKitchenMenu } from "@/lib/menu";
import { DishCard } from "./DishCard";
import { BuildComboModal } from "./BuildComboModal";
import { ManualBookingStrip } from "./ManualBookingStrip";

interface MenuSectionProps {
  dishes?: KitchenMenuItem[];
  showSearchAndSpice?: boolean;
  previewLimit?: number;
  heading?: string;
  subheading?: string;
}

export function MenuSection({
  dishes: dishesProp,
  showSearchAndSpice = false,
  previewLimit,
  heading = "Today's Cast-Iron Menu",
  subheading = "Small-batch Karnataka classics cooked fresh in stone-ground Byadagi masala and pure cow ghee.",
}: MenuSectionProps) {
  const { dishes: liveDishes } = useKitchenMenu();
  const dishes = dishesProp ?? liveDishes;
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSpice, setSelectedSpice] = useState<"All" | SpiceLevel>("All");
  const [query, setQuery] = useState("");
  const [comboOpen, setComboOpen] = useState(false);

  const filteredDishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = dishes.filter((dish) => {
      const catMatch =
        selectedCategory === "All" || dish.category === selectedCategory;
      const spiceMatch =
        selectedSpice === "All" || dish.spiceLevel === selectedSpice;
      const queryMatch =
        !q ||
        dish.name.toLowerCase().includes(q) ||
        dish.kannadaName.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q);
      return catMatch && spiceMatch && queryMatch;
    });

    if (previewLimit && selectedCategory === "All" && !q) {
      return result.slice(0, previewLimit);
    }
    return result;
  }, [dishes, selectedCategory, selectedSpice, query, previewLimit]);

  return (
    <section id="menu" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-parchment-border pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-byadagi">
            {kitchenConfig.brand.batchLabel}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
            {heading}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {subheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setComboOpen(true)}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full bg-turmeric px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-turmeric-dark hover:text-cream"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Build Your Own Combo
          </button>

          {previewLimit && (
            <Link
              href="/menu"
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border border-ink px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              View Full Menu ({dishes.length})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Menu categories"
        >
          {kitchenConfig.categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "border-ink bg-ink text-cream"
                    : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong hover:text-ink"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {showSearchAndSpice && (
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ragi, biryani, mutton..."
                className="w-full rounded-full border border-parchment-border bg-cream-card py-2 pl-9 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-turmeric focus:outline-none sm:w-60"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(["All", "Mild", "Medium", "Byadagi Fiery"] as const).map(
                (level) => {
                  const active = selectedSpice === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSelectedSpice(level)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-byadagi bg-byadagi-soft text-byadagi"
                          : "border-parchment-border bg-cream-card text-ink-muted hover:border-parchment-strong"
                      }`}
                    >
                      {level !== "All" && (
                        <Flame className="h-3 w-3 fill-current" />
                      )}
                      {level === "All" ? "All Spice" : level}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        )}
      </div>

      {/* Dish Grid */}
      {filteredDishes.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-parchment-strong bg-cream-card px-6 py-16 text-center">
          <p className="font-serif text-xl font-semibold text-ink">
            No dishes match that filter
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSelectedSpice("All");
              setQuery("");
            }}
            className="mt-4 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      )}

      {/* Manual Phone / WhatsApp Booking Bar */}
      <div className="mt-10">
        <ManualBookingStrip compact />
      </div>

      {/* Subtle Aggregator Pill Bar */}
      <div className="mt-5 flex flex-col items-center justify-center gap-3 rounded-full border border-parchment-border bg-cream-warm/70 px-5 py-3.5 text-center sm:inline-flex sm:w-full sm:flex-row sm:justify-between sm:px-7">
        <p className="text-xs font-medium text-ink-muted sm:text-sm">
          Prefer ordering via food apps?{" "}
          <span className="font-semibold text-ink">
            Also available on Swiggy &amp; Zomato
          </span>{" "}
          <span className="text-ink-subtle">(direct orders always enjoy ₹0 rider fee).</span>
        </p>
        <div className="flex items-center gap-2">
          <a
            href={kitchenConfig.aggregators.swiggyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-turmeric/40 bg-cream-card px-3.5 py-1.5 text-xs font-semibold text-turmeric-dark transition-colors hover:bg-turmeric hover:text-cream"
          >
            {kitchenConfig.aggregators.swiggyLabel}
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={kitchenConfig.aggregators.zomatoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-byadagi/30 bg-cream-card px-3.5 py-1.5 text-xs font-semibold text-byadagi transition-colors hover:bg-byadagi hover:text-cream"
          >
            {kitchenConfig.aggregators.zomatoLabel}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {comboOpen && (
        <BuildComboModal dishes={dishes} onClose={() => setComboOpen(false)} />
      )}
    </section>
  );
}
