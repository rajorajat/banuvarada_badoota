import { MessageCircle, Phone } from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";

interface ManualBookingStripProps {
  heading?: string;
  message?: string;
  compact?: boolean;
}

export function ManualBookingStrip({
  heading = "Call or WhatsApp to Book Manually",
  message = `Namaskara ${kitchenConfig.brand.name}! I would like to place a manual order.`,
  compact = false,
}: ManualBookingStripProps) {
  const telHref = `tel:${kitchenConfig.payments.supportPhone.replace(/\s+/g, "")}`;
  const waHref = `https://wa.me/${kitchenConfig.payments.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;

  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-parchment-border bg-cream-warm/70 px-4 py-3 text-xs">
        <p className="font-medium text-ink">
          <span className="text-ink-muted">{heading}:</span>{" "}
          <strong className="text-ink">{kitchenConfig.payments.supportPhone}</strong>
        </p>
        <div className="flex items-center gap-2">
          <a
            href={telHref}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-ink/20 bg-cream-card px-3.5 py-1.5 font-semibold text-ink transition-colors hover:border-ink"
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-leaf px-3.5 py-1.5 font-semibold text-cream transition-colors hover:bg-leaf-dark"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-parchment-border bg-cream-card p-6 shadow-editorial sm:flex-row sm:items-center">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-byadagi">
          Prefer Direct Human Help?
        </p>
        <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
          {heading}:{" "}
          <span className="text-byadagi">{kitchenConfig.payments.supportPhone}</span>
        </h3>
        <p className="mt-1 text-xs text-ink-muted">
          Speak directly with our home kitchen for custom spice preferences, family combos, or manual orders.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={telHref}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink bg-cream-card px-5 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          <Phone className="h-4 w-4" />
          Call {kitchenConfig.payments.supportPhone}
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-leaf px-5 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-leaf-dark"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp Order
        </a>
      </div>
    </div>
  );
}
