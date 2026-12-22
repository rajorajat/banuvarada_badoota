import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-ink">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-ink-subtle">
        {kitchenConfig.brand.name} • Last updated December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            1. Details We Collect
          </h2>
          <p className="mt-2">
            When you place a direct order, we collect your name, phone number,
            Gmail address, delivery address, optional cooking notes, and optional
            Google Maps GPS link solely to prepare and deliver your food.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            2. Payment Information
          </h2>
          <p className="mt-2">
            All orders are currently{" "}
            <strong className="text-ink">Cash on Delivery (COD)</strong>,
            payable to our rider on arrival. We do not collect or store any card,
            bank, or online payment details on this website.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            3. Order Alerts &amp; Riders
          </h2>
          <p className="mt-2">
            Your order summary, contact number, address, and shared Google Maps
            pin are sent to our kitchen admin team (via our internal dashboard
            and Telegram order alert) and shared only with our assigned rider to
            complete your delivery.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            4. Contact Us
          </h2>
          <p className="mt-2">
            To request deletion of your order details, contact{" "}
            {kitchenConfig.payments.supportEmail}.
          </p>
        </section>
      </div>
    </div>
  );
}
