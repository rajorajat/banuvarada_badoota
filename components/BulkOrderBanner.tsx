import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";

export function BulkOrderBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-turmeric/35 bg-gradient-to-br from-turmeric-soft/80 via-cream-card to-cream-warm p-7 shadow-editorial md:flex-row md:items-center lg:p-9">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-byadagi">
            <Users className="h-3.5 w-3.5" />
            Corporate &amp; Small Events • 15–150+ Guests
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-3xl">
            Hosting a corporate lunch, birthday, or small family function?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Banuvarada Badoota takes bulk Sunday &amp; event orders — custom Karnataka non-veg spreads, Ragi Mudde &amp; Naati Koli Saaru, Donne Biryani trays, and cast-iron starters cooked fresh.
          </p>
        </div>

        <Link
          href="/bulk-orders"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-byadagi px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark"
        >
          Enquire for Bulk Orders
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
