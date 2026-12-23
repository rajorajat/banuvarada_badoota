import Link from "next/link";
import {
  ArrowRight,
  Bike,
  Check,
  Clock,
  ExternalLink,
  Flame,
  HeartHandshake,
  Leaf,
  Sparkles,
} from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { ScrollReveal } from "@/components/ScrollReveal";
import { MenuSection } from "@/components/MenuSection";
import { BulkOrderBanner } from "@/components/BulkOrderBanner";
import { ManualBookingStrip } from "@/components/ManualBookingStrip";

export default function HomePage() {
  const isOpen = kitchenConfig.status.isOpen;

  return (
    <div className="overflow-x-hidden">
      {/* ------------------------------------------------------------------ */}
      {/* HERO — Asymmetric Editorial Split                                   */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative border-b border-parchment-border">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-8 lg:pb-24 lg:pt-14">
          {/* Left Copy Column */}
          <div className="lg:col-span-7">
            <ScrollReveal yOffset={12}>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-parchment-border bg-cream-card px-3.5 py-1.5 text-xs">
                <span className="font-kannada font-semibold text-byadagi">
                  {kitchenConfig.brand.kannadaName}
                </span>
                <span className="text-parchment-strong">•</span>
                <span className="font-medium uppercase tracking-[0.14em] text-ink-muted">
                  Home Cloud Kitchen
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.08} yOffset={18}>
              <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[4rem]">
                Sunday&apos;s Feast,{" "}
                <span className="italic text-byadagi">Cooked Fresh</span> at
                Home.
              </h1>
            </ScrollReveal>

            <ScrollReveal delay={0.14} yOffset={16}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
                {kitchenConfig.brand.subTagline}
              </p>
            </ScrollReveal>

            {/* Value Highlight Strip */}
            <ScrollReveal delay={0.18} yOffset={14}>
              <div className="mt-7 inline-flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-leaf/25 bg-leaf-soft/75 px-4 py-3 text-sm text-ink">
                <span className="inline-flex items-center gap-1.5 font-semibold text-leaf">
                  <Sparkles className="h-4 w-4" />
                  ₹0 Delivery Fee Direct
                </span>
                <span className="hidden h-4 w-px bg-leaf/25 sm:inline-block" />
                <span className="text-xs font-medium text-ink-muted sm:text-sm">
                  Delivered hot by our own kitchen riders — no inflated app markups.
                </span>
              </div>
            </ScrollReveal>

            {/* CTAs */}
            <ScrollReveal delay={0.22} yOffset={14}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/menu"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-byadagi px-7 py-3.5 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-byadagi-dark"
                >
                  Order Direct — ₹0 Delivery
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#menu"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 bg-cream-card px-7 py-3.5 text-sm font-semibold text-ink transition-colors duration-200 hover:border-ink"
                >
                  View Today&apos;s Batch
                </a>
              </div>
            </ScrollReveal>

            {/* Subtle editorial footnotes */}
            <ScrollReveal delay={0.26} yOffset={10}>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-parchment-border pt-6">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    Delivery
                  </dt>
                  <dd className="mt-1 font-serif text-xl font-semibold text-ink">
                    ₹0 Direct
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    Masalas
                  </dt>
                  <dd className="mt-1 font-serif text-xl font-semibold text-ink">
                    Stone-Ground
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    Kitchen
                  </dt>
                  <dd className="mt-1 font-serif text-xl font-semibold text-ink">
                    Small Batch
                  </dd>
                </div>
              </dl>
            </ScrollReveal>
          </div>

          {/* Right Editorial Food Showcase Card */}
          <div className="lg:col-span-5">
            <ScrollReveal delay={0.12} yOffset={22}>
              <div className="relative overflow-hidden rounded-[26px] border border-parchment-border bg-cream-card p-3 shadow-editorial">
                <div className="relative overflow-hidden rounded-[20px] bg-cream-warm">
                  <img
                    src="/images/hero-feast.jpg"
                    alt="Banuvarada Badoota Sunday feast served on a fresh banana leaf with Ragi Mudde, Naati Koli Saaru, Donne Biryani, and Mutton Pepper Dry"
                    className="aspect-[3/4] w-full object-cover"
                  />
                  {/* Soft bottom gradient for legible caption */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent" />

                  {/* Top Badge: Fresh Home Batch */}
                  <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/30 bg-ink/70 px-3 py-1 text-[11px] font-semibold text-cream backdrop-blur-sm">
                      <Leaf className="h-3.5 w-3.5 text-emerald-300" />
                      Fresh Home Batch • Made to Order
                    </span>
                  </div>

                  {/* Bottom Live Status & Featured Caption */}
                  <div className="absolute inset-x-4 bottom-4 space-y-2.5 text-cream">
                    <div className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-ink/75 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isOpen
                            ? "bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.2)]"
                            : "bg-amber-400"
                        }`}
                      />
                      <span>
                        {isOpen
                          ? kitchenConfig.status.badgeLabel
                          : kitchenConfig.status.closedLabel}
                      </span>
                    </div>

                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl font-semibold leading-tight text-cream">
                          The Sunday Badoota Leaf
                        </p>
                        <p className="mt-0.5 text-xs text-cream/80">
                          {kitchenConfig.status.dispatchWindow}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-turmeric px-3 py-1 text-xs font-bold text-ink">
                        From ₹130
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* DIRECT VS AGGREGATOR COMPARISON STRIP                               */}
      {/* ------------------------------------------------------------------ */}
      <section
        id="why-direct"
        className="border-b border-parchment-border bg-cream-warm/55"
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <ScrollReveal>
            <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-parchment-border bg-cream-card shadow-editorial md:grid-cols-12">
              {/* Direct Ordering Column */}
              <div className="border-b border-parchment-border bg-gradient-to-br from-leaf-soft/75 via-cream-card to-cream-card p-7 md:col-span-7 md:border-b-0 md:border-r lg:p-9">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-leaf px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-cream">
                    Best Value • Direct
                  </span>
                  <span className="text-xs font-medium text-leaf">
                    Save {kitchenConfig.pricing.estimatedSavingsRange} per order
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Order Direct on {kitchenConfig.brand.name}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  When you skip aggregator commissions, your money goes straight into farm-raised naati koli, pure ghee, and fair kitchen pay.
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      icon: Sparkles,
                      title: "₹0 Rider Fee",
                      desc: "No platform or surge charges",
                    },
                    {
                      icon: HeartHandshake,
                      title: "Honest Home Prices",
                      desc: "15–20% lower than app menus",
                    },
                    {
                      icon: Bike,
                      title: "Own Kitchen Riders",
                      desc: "Hot delivery straight from stove",
                    },
                  ].map((item) => (
                    <li
                      key={item.title}
                      className="rounded-2xl border border-leaf/15 bg-cream-card p-3.5"
                    >
                      <item.icon className="h-4 w-4 text-leaf" />
                      <p className="mt-2 text-xs font-bold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-ink-subtle">
                        {item.desc}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Aggregator Column */}
              <div className="flex flex-col justify-between bg-cream-warm/40 p-7 md:col-span-5 lg:p-9">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-subtle">
                    Also available on
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-ink">
                    Swiggy &amp; Zomato
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    If you already have app credits or live outside our direct rider radius, you can still find our Sunday batches there.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-ink-muted">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-ink-subtle" />
                      Standard app packaging &amp; platform fees apply
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-ink-subtle" />
                      Tracked through aggregator fleet
                    </li>
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <a
                    href={kitchenConfig.aggregators.swiggyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-turmeric/45 bg-cream-card px-4 py-2.5 text-xs font-semibold text-turmeric-dark transition-colors hover:bg-turmeric hover:text-cream"
                  >
                    Order on {kitchenConfig.aggregators.swiggyLabel}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={kitchenConfig.aggregators.zomatoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-byadagi/35 bg-cream-card px-4 py-2.5 text-xs font-semibold text-byadagi transition-colors hover:bg-byadagi hover:text-cream"
                  >
                    Order on {kitchenConfig.aggregators.zomatoLabel}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* MANUAL BOOKING CALL / WHATSAPP STRIP                                */}
      {/* ------------------------------------------------------------------ */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <ManualBookingStrip />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* SIGNATURE MENU PREVIEW                                              */}
      {/* ------------------------------------------------------------------ */}
      <MenuSection
        previewLimit={6}
        heading="Signature Karnataka Badoota"
        subheading="Every Sunday feast is slow-simmered in small batches — hand-pounded masalas, fresh coriander & mint, and zero artificial colour."
      />

      {/* ------------------------------------------------------------------ */}
      {/* BULK ORDERS & CATERING BANNER                                       */}
      {/* ------------------------------------------------------------------ */}
      <BulkOrderBanner />

      {/* ------------------------------------------------------------------ */}
      {/* EDITORIAL KITCHEN STORY NOTE                                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="border-t border-parchment-border bg-ink text-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="lg:col-span-5">
            <p className="font-kannada text-sm font-medium text-amber-300">
              ಮನೆಯ ರುಚಿ • ಸಾಂಪ್ರದಾಯಿಕ ಬಾಡೂಟ
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-cream sm:text-4xl">
              No commercial gravies. Just patient cast-iron cooking.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-7">
            {[
              {
                icon: Flame,
                step: "01",
                title: "Roasted Byadagi & Pepper",
                desc: "Every batch starts with whole sun-dried Byadagi chillies, Tellicherry pepper, and shallots roasted dry before grinding.",
              },
              {
                icon: Clock,
                step: "02",
                title: "Slow-Simmered Stock",
                desc: "Country chicken and goat simmer gently on low flame so the bones enrich the saaru naturally — never rushed.",
              },
              {
                icon: Leaf,
                step: "03",
                title: "Packed Hot, Delivered Free",
                desc: "Dispatched in insulated containers by our own kitchen riders for ₹0 delivery fee inside our 7 km zone.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-cream/15 bg-cream/5 p-5"
              >
                <div className="flex items-center justify-between">
                  <item.icon className="h-5 w-5 text-turmeric" />
                  <span className="font-serif text-xs italic text-cream/50">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-cream">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-cream/75">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
