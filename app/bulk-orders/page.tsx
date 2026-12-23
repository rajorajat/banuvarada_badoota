"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  MessageCircle,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import type { BulkEventType, BulkInquiry } from "@/lib/supabase/types";
import { ManualBookingStrip } from "@/components/ManualBookingStrip";

const EVENT_TYPES: BulkEventType[] = [
  "Corporate Event",
  "Small Function",
  "Birthday",
  "Family Gathering",
  "Other",
];

export default function BulkOrdersPage() {
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState<BulkEventType>("Corporate Event");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("40");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [preferredDishes, setPreferredDishes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<BulkInquiry | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bulk-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactName: contactName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          eventType,
          eventDate,
          guestCount: Number(guestCount),
          deliveryArea: deliveryArea.trim(),
          preferredDishes: preferredDishes.trim() || null,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        inquiry?: BulkInquiry;
        error?: string;
      };
      if (!res.ok || !payload.inquiry) {
        throw new Error(payload.error ?? "Could not submit your inquiry.");
      }
      setSubmitted(payload.inquiry);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not submit your inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppUrl = (inquiry: BulkInquiry) => {
    const text = [
      `Namaskara ${kitchenConfig.brand.name}!`,
      `Sharing my bulk order inquiry *${inquiry.inquiryNumber}*:`,
      `Name: ${inquiry.contactName}`,
      `Phone: ${inquiry.phone}`,
      `Event: ${inquiry.eventType} on ${inquiry.eventDate}`,
      `Guests: ${inquiry.guestCount}`,
      `Area/Pincode: ${inquiry.deliveryArea}`,
      inquiry.preferredDishes ? `Dishes/Notes: ${inquiry.preferredDishes}` : null,
    ]
      .filter((l): l is string => l !== null)
      .join("\n");
    return `https://wa.me/${kitchenConfig.payments.whatsappNumber}?text=${encodeURIComponent(
      text
    )}`;
  };

  return (
    <div className="bg-cream">
      {/* Header Band */}
      <div className="border-b border-parchment-border bg-cream-warm/55">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <p className="mt-4 font-kannada text-sm font-semibold text-byadagi">
            {kitchenConfig.brand.kannadaName} • ಸಮಾರಂಭ ಮತ್ತು ಬಲ್ಕ್ ಆರ್ಡರ್
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Bulk Orders &amp; Event Catering
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Authentic, home-crafted Karnataka non-veg feasts for{" "}
            <strong className="text-ink">15 to 150+ guests</strong> — prepared
            fresh in small heirloom batches and delivered hot to your venue.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: What We Cater */}
        <div className="space-y-6 lg:col-span-5">
          {[
            {
              icon: Users,
              title: "Corporate Team Lunches",
              desc: "Individual banana-leaf feast boxes or family-style Donne Biryani & Naati Koli trays for Friday/team lunches.",
            },
            {
              icon: UtensilsCrossed,
              title: "Housewarmings & Family Functions",
              desc: "Traditional Sunday badoota spreads: Ragi Mudde, Naati Koli Saaru, Mutton Pepper Dry, Boti Gojju & Egg Masala.",
            },
            {
              icon: CalendarDays,
              title: "Birthdays & Weekend Gatherings",
              desc: "Custom spice levels, curated combos for 15–150+ guests, and dependable on-time dispatch from our kitchen.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-parchment-border bg-cream-card p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-turmeric/30 bg-turmeric-soft text-turmeric-dark">
                <item.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {item.desc}
              </p>
            </div>
          ))}

          <ManualBookingStrip
            compact
            heading="Quick Event Quote"
            message="Namaskara Banuvarada Badoota! I want to enquire about a bulk / catering order."
          />
        </div>

        {/* Right: Inquiry Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-3xl border border-leaf/30 bg-leaf-soft p-8 text-center shadow-editorial sm:p-10">
              <CheckCircle2 className="mx-auto h-12 w-12 text-leaf" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
                Inquiry {submitted.inquiryNumber}
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-ink">
                Dhanyavadagalu, {submitted.contactName}!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                We&apos;ve received your bulk inquiry for{" "}
                <strong className="text-ink">
                  {submitted.guestCount} guests
                </strong>{" "}
                on <strong className="text-ink">{submitted.eventDate}</strong>.
                Our kitchen team will call you shortly with a custom menu quote.
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href={buildWhatsAppUrl(submitted)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-leaf px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-leaf-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                  Also Message on WhatsApp
                </a>
                <Link
                  href="/menu"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink bg-cream-card px-6 py-3 text-sm font-semibold text-ink hover:bg-ink hover:text-cream"
                >
                  Browse Full Menu
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-parchment-border bg-cream-card p-6 shadow-editorial sm:p-8"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-byadagi">
                Custom Quote Request
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">
                Tell us about your event
              </h2>
              <p className="mt-1 text-xs text-ink-subtle">
                No login required — instant alert goes straight to our kitchen desk.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Your full name"
                    className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Event Type *
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) =>
                      setEventType(e.target.value as BulkEventType)
                    }
                    className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Expected Guest Count *
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={2000}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Delivery Area / Pincode *
                </label>
                <input
                  type="text"
                  required
                  value={deliveryArea}
                  onChange={(e) => setDeliveryArea(e.target.value)}
                  placeholder="e.g. Indiranagar / Koramangala, 560038"
                  className="min-h-[44px] w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                />
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Preferred Dishes / Notes (optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={800}
                  value={preferredDishes}
                  onChange={(e) => setPreferredDishes(e.target.value)}
                  placeholder="e.g. 40 Donne Chicken Biryani boxes, 20 Ragi Mudde + Naati Koli Saaru, Mutton Pepper Dry tray, mild spice..."
                  className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div className="mt-4 rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-2.5 text-xs font-medium text-byadagi">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-byadagi px-6 py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark disabled:opacity-60"
              >
                {submitting ? "Sending Inquiry..." : "Submit Bulk Order Inquiry"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
