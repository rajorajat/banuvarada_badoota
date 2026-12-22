import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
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
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-xs text-ink-subtle">
        {kitchenConfig.brand.name} • Last updated December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-muted">
        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            1. Fresh Small-Batch Orders
          </h2>
          <p className="mt-2">
            All dishes at {kitchenConfig.brand.name} are cooked fresh in small
            batches at our home cloud kitchen. Availability and dispatch times
            ({kitchenConfig.status.dispatchWindow}) depend on batch capacity.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            2. Payment Method (Cash on Delivery)
          </h2>
          <p className="mt-2">
            All direct orders are currently{" "}
            <strong className="text-ink">Cash on Delivery (COD) only</strong>,
            payable in full to our kitchen rider upon arrival at your doorstep.
            Direct orders carry a ₹0 delivery fee within our kitchen delivery
            radius.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            3. Pricing &amp; Delivery Area
          </h2>
          <p className="mt-2">
            Menu prices displayed on our site reflect honest direct-kitchen
            pricing. Final order totals are verified server-side against our
            live menu before confirming dispatch.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-xl font-semibold text-ink">
            4. Contact
          </h2>
          <p className="mt-2">
            For any questions regarding your order, reach us at{" "}
            {kitchenConfig.payments.displayPhone} or via WhatsApp.
          </p>
        </section>
      </div>
    </div>
  );
}
