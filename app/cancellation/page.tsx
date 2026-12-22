import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";

export const metadata: Metadata = {
  title: "Cancellation Policy",
};

export default function CancellationPage() {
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
        Cancellation Policy
      </h1>
      <p className="mt-2 text-xs text-ink-subtle">
        {kitchenConfig.brand.name} • Last updated December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            1. Cancelling Before Cooking Begins
          </h2>
          <p className="mt-2">
            You may cancel your order free of charge before our kitchen moves it
            to <strong className="text-ink">Cooking in Kitchen</strong> by
            calling or messaging us on WhatsApp at{" "}
            {kitchenConfig.payments.displayPhone}.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            2. Once Cooking Has Started
          </h2>
          <p className="mt-2">
            Because every batch is freshly prepared to order, cancellations
            cannot be accepted once your feast has entered preparation or has
            been dispatched with our rider.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            3. Payment &amp; Refunds
          </h2>
          <p className="mt-2">
            All orders are currently{" "}
            <strong className="text-ink">Cash on Delivery (COD)</strong>,
            payable to our rider on arrival. No online pre-payments are
            collected, so no online refunds are required for cancelled orders.
          </p>
        </section>
      </div>
    </div>
  );
}
