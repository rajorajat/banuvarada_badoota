"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { formatCustomizationSummary, useCartHydrated } from "@/store/cart";
import { calculateEstimatedSavings, formatInr } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotalInr,
    isDrawerOpen,
    closeDrawer,
    increment,
    decrement,
    removeItem,
    clearCart,
  } = useCartHydrated();

  const savingsInr = calculateEstimatedSavings(items);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    if (isDrawerOpen) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Your Feast Box"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-ink/40 backdrop-blur-[2px]"
          />

          {/* Slide-over panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-parchment-border bg-cream shadow-drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-parchment-border px-6 py-5">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Your Feast Box
                </h2>
                <p className="text-xs text-ink-subtle">
                  {totalCount === 0
                    ? "Empty — add dishes from today's batch"
                    : `${totalCount} ${totalCount === 1 ? "item" : "items"} • Direct ₹0 Delivery`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-parchment-border bg-cream-card text-ink-muted transition-colors hover:border-ink hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Savings Callout */}
            {items.length > 0 && (
              <div className="border-b border-leaf/20 bg-leaf-soft px-6 py-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-leaf">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    You saved {kitchenConfig.pricing.estimatedSavingsRange} on rider fees by ordering direct!
                  </span>
                </p>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-parchment-border bg-cream-warm text-ink-subtle">
                    <ShoppingBag className="h-7 w-7" />
                  </span>
                  <h3 className="mt-5 font-serif text-lg font-semibold text-ink">
                    Your banana leaf is waiting
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
                    Add Naati Koli Saaru, Ragi Mudde, or Donne Biryani to lock in ₹0 home delivery.
                  </p>
                  <Link
                    href="/menu"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream transition-colors hover:bg-byadagi"
                  >
                    Explore Today&apos;s Menu
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-parchment-border">
                  {items.map((item) => {
                    const customSummary = formatCustomizationSummary(
                      item.customization
                    );
                    return (
                    <li key={item.cartKey} className="flex items-start justify-between gap-4 py-4 first:pt-0">
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-base font-semibold leading-snug text-ink">
                          {item.name}
                        </p>
                        <p className="font-kannada text-[11px] text-byadagi/75">
                          {item.kannadaName}
                        </p>
                        {customSummary && (
                          <p className="mt-1 rounded-lg bg-cream-warm px-2 py-1 text-[11px] leading-snug text-ink-muted">
                            {customSummary}
                          </p>
                        )}
                        <p className="mt-1 text-sm font-medium text-ink-muted">
                          {formatInr(item.priceInr)} each
                        </p>
                        <div className="mt-2.5 flex items-center gap-3">
                          <div className="inline-flex items-center gap-1 rounded-full border border-parchment-border bg-cream-card p-0.5">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => decrement(item.cartKey)}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-ink hover:bg-cream-warm"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[1.5rem] text-center text-xs font-bold text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => increment(item.cartKey)}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-cream hover:bg-byadagi"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.cartKey)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-subtle hover:text-byadagi"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                      <span className="shrink-0 font-sans text-sm font-bold text-ink">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-parchment-border bg-cream-card px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-ink-muted">
                    <span>Subtotal</span>
                    <span className="font-medium text-ink">
                      {formatInr(subtotalInr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Direct Delivery Fee</span>
                    <span className="font-semibold text-leaf">₹0 (Free)</span>
                  </div>
                  <div className="flex justify-between border-t border-parchment-border pt-2.5 text-base font-bold text-ink">
                    <span>Total to Pay</span>
                    <span>{formatInr(subtotalInr)}</span>
                  </div>
                  <p className="text-[11px] text-leaf">
                    Est. {formatInr(savingsInr)} saved vs. Swiggy/Zomato menu &amp; rider fees.
                  </p>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-byadagi px-5 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark"
                >
                  Proceed to Zero-Fee Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={clearCart}
                  className="mt-2.5 w-full text-center text-xs font-medium text-ink-subtle hover:text-ink"
                >
                  Clear Feast Box
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
