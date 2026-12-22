import type { Metadata } from "next";
import { kitchenConfig } from "@/config/kitchen";
import { MenuSection } from "@/components/MenuSection";
import { BulkOrderBanner } from "@/components/BulkOrderBanner";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore today's small-batch Karnataka non-veg menu — Naati Koli Saaru, Ragi Mudde, Donne Chicken Biryani, Mutton Pepper Dry, and more.",
};

export default function MenuPage() {
  return (
    <div className="bg-cream">
      <div className="border-b border-parchment-border bg-cream-warm/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="font-kannada text-sm font-semibold text-byadagi">
            {kitchenConfig.brand.kannadaName} • ಪೂರ್ಣ ಮೆನು
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Full Sunday Menu
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Direct orders carry{" "}
            <strong className="font-semibold text-leaf">₹0 rider fee</strong>{" "}
            and honest home prices compared to delivery apps. Dispatch window:{" "}
            {kitchenConfig.status.dispatchWindow}.
          </p>
        </div>
      </div>

      <MenuSection
        showSearchAndSpice
        heading="Cooked Fresh Today"
        subheading="Filter by category, spice intensity, or search your favourite Karnataka dish."
      />

      <BulkOrderBanner />
    </div>
  );
}
