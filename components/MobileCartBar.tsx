"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCartHydrated } from "@/store/cart";
import { formatInr } from "@/lib/utils";

export function MobileCartBar() {
  const pathname = usePathname();
  const { totalCount, subtotalInr, openDrawer } = useCartHydrated();

  const hiddenOnRoute =
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/orders/");

  const show = totalCount > 0 && !hiddenOnRoute;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-3 z-30 md:hidden"
        >
          <button
            type="button"
            onClick={openDrawer}
            className="flex w-full items-center justify-between rounded-2xl border border-ink/10 bg-ink px-4 py-3.5 text-cream shadow-xl active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-turmeric text-ink">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-xs font-semibold leading-tight text-cream">
                  {totalCount} {totalCount === 1 ? "dish" : "dishes"} •{" "}
                  {formatInr(subtotalInr)}
                </p>
                <p className="text-[11px] font-medium text-emerald-300">
                  ₹0 Direct Delivery Applied
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-ink">
              View Box
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
