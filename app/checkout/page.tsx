"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  LocateFixed,
  MapPin,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { calculateEstimatedSavings, formatInr } from "@/lib/utils";
import { formatCustomizationSummary, useCartHydrated } from "@/store/cart";
import { ManualBookingStrip } from "@/components/ManualBookingStrip";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalInr, hydrated, clearCart } = useCartHydrated();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addressLabel, setAddressLabel] = useState("Home");
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pincode, setPincode] = useState("560038");
  const [mapUrl, setMapUrl] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState<string | null>(null);
  const [cookingNotes, setCookingNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `bb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const deliveryFee = kitchenConfig.pricing.directDeliveryFeeInr;
  const totalInr = subtotalInr + deliveryFee;
  const estimatedSavings = calculateEstimatedSavings(items);

  const handleFetchGpsLocation = () => {
    setErrorMsg(null);
    setLocationMsg(null);

    if (typeof window === "undefined" || !navigator.geolocation) {
      setErrorMsg(
        "GPS location is not supported in this browser. You can paste a Google Maps link below."
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const link = `https://www.google.com/maps?q=${lat},${lng}`;
        setMapUrl(link);
        setLocationMsg(`Pinned exact GPS (${lat}, ${lng})`);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setErrorMsg(
          "Could not access GPS location. Please allow location permission or paste your Google Maps link."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg("Your Feast Box is empty.");
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid 10-digit phone number for our rider.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter your Gmail address.");
      return;
    }
    if (!addressLine.trim()) {
      setErrorMsg("Please enter your complete delivery address.");
      return;
    }

    setSubmitting(true);

    try {
      const fullAddress = `${addressLine.trim()}${
        pincode.trim() ? `, Bengaluru - ${pincode.trim()}` : ""
      }`;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: phone.trim(),
          customer_email: email.trim().toLowerCase(),
          address_label: addressLabel.trim() || "Home",
          delivery_address: fullAddress,
          landmark: landmark.trim() || null,
          map_url: mapUrl.trim() || null,
          cooking_notes: cookingNotes.trim() || null,
          idempotencyKey: idempotencyKeyRef.current,
          items: items.map((item) => ({
            menu_item_id: item.id,
            quantity: item.quantity,
            customization: item.customization ?? null,
          })),
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        order?: { id: string };
        error?: string;
      };

      if (!res.ok || !payload.order) {
        throw new Error(payload.error ?? "Failed to place order.");
      }

      clearCart();
      router.push(`/orders/${payload.order.id}?placed=1`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong while placing your order."
      );
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center text-sm text-ink-muted">
        Loading your Feast Box...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-parchment-border bg-cream-card p-10 shadow-editorial">
          <ShoppingBag className="mx-auto h-10 w-10 text-ink-subtle" />
          <h1 className="mt-4 font-serif text-3xl font-semibold text-ink">
            Your Feast Box is empty
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Add your Sunday favourites before checking out for ₹0 delivery.
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-byadagi px-6 py-3 text-sm font-semibold text-cream hover:bg-byadagi-dark"
          >
            Explore Today&apos;s Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Menu
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-parchment-border pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-byadagi">
            Direct Zero-Fee Checkout
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Complete Your Sunday Order
          </h1>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-leaf/25 bg-leaf-soft px-3.5 py-1.5 text-xs font-semibold text-leaf">
          <Sparkles className="h-3.5 w-3.5" />
          Saving {kitchenConfig.pricing.estimatedSavingsRange} vs. apps
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            {/* Customer & Delivery Details */}
            <section className="rounded-3xl border border-parchment-border bg-cream-card p-6 sm:p-7">
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
                <MapPin className="h-4 w-4 text-byadagi" />
                Your Details &amp; Delivery Location
              </h2>
              <p className="mt-1 text-xs text-ink-subtle">
                No login required — enter your details &amp; pin your Google Maps location so our rider reaches your exact doorstep.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Phone Number (for rider) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Gmail Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                />
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Full Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House/Flat No., Apartment, Street, Area"
                  className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Landmark
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near temple / park"
                    className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Pincode
                  </label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560038"
                    className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Label
                  </label>
                  <select
                    value={addressLabel}
                    onChange={(e) => setAddressLabel(e.target.value)}
                    className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Google Maps GPS Location Pin */}
              <div className="mt-5 rounded-2xl border border-parchment-border bg-cream p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-ink">
                      Google Maps Location Pin (Recommended)
                    </p>
                    <p className="text-[11px] text-ink-subtle">
                      Sent directly to our kitchen &amp; rider for exact doorstep delivery.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={locating}
                    onClick={handleFetchGpsLocation}
                    className="inline-flex items-center gap-1.5 rounded-full bg-leaf px-3.5 py-2 text-xs font-semibold text-cream transition-colors hover:bg-leaf-dark disabled:opacity-60"
                  >
                    <LocateFixed className="h-3.5 w-3.5" />
                    {locating ? "Fetching GPS..." : "Use Current Location"}
                  </button>
                </div>

                {locationMsg && (
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-leaf">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {locationMsg}
                  </p>
                )}

                <input
                  type="url"
                  value={mapUrl}
                  onChange={(e) => setMapUrl(e.target.value)}
                  placeholder="https://www.google.com/maps?q=... (auto-filled or paste link)"
                  className="mt-3 w-full rounded-xl border border-parchment-border bg-cream-card px-3.5 py-2 text-xs text-ink focus:border-turmeric focus:outline-none"
                />
              </div>

              <div className="mt-5">
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Spice &amp; Cooking Notes (optional)
                </label>
                <input
                  type="text"
                  value={cookingNotes}
                  onChange={(e) => setCookingNotes(e.target.value)}
                  placeholder='e.g. "extra sherva", "less spicy for kids", "extra banana leaf"'
                  className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-turmeric focus:outline-none"
                />
              </div>
            </section>

            {/* Payment Method — Cash on Delivery Only */}
            <section className="rounded-3xl border border-leaf/25 bg-leaf-soft/50 p-6 sm:p-7">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-leaf/25 bg-cream-card text-leaf">
                  <Banknote className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">
                    Payment Method: Cash on Delivery
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    Pay <strong className="text-ink">{formatInr(totalInr)}</strong> to our rider when your feast arrives (₹0 delivery fee).
                  </p>
                </div>
              </div>
            </section>

            {errorMsg && (
              <div className="rounded-xl border border-byadagi/30 bg-byadagi-soft px-4 py-3 text-xs font-medium text-byadagi">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-byadagi px-6 py-4 text-sm font-semibold text-cream transition-colors hover:bg-byadagi-dark disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting
                ? "Confirming with kitchen..."
                : `Place Direct Order • ${formatInr(totalInr)}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-parchment-border bg-cream-card p-6 shadow-editorial sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Feast Box Summary
            </h2>
            <p className="mt-1 text-xs text-ink-subtle">
              {kitchenConfig.pricing.riderNote}
            </p>

            <ul className="mt-5 divide-y divide-parchment-border">
              {items.map((item) => {
                const customSummary = formatCustomizationSummary(
                  item.customization
                );
                return (
                  <li
                    key={item.cartKey}
                    className="flex items-start justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">
                        {item.quantity} × {item.name}
                      </p>
                      <p className="font-kannada text-[11px] text-byadagi/75">
                        {item.kannadaName}
                      </p>
                      {customSummary && (
                        <p className="mt-1 text-[11px] text-ink-muted">
                          {customSummary}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-semibold text-ink">
                      {formatInr(item.priceInr * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-parchment-border pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Item Subtotal</span>
                <span className="font-medium text-ink">
                  {formatInr(subtotalInr)}
                </span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Delivery Fee (Own Kitchen Team)</span>
                <span className="font-semibold text-leaf">₹0</span>
              </div>
              <div className="flex justify-between border-t border-parchment-border pt-3 text-base font-bold text-ink">
                <span>Total (Cash on Delivery)</span>
                <span>{formatInr(totalInr)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-leaf/25 bg-leaf-soft p-3.5 text-xs text-leaf">
              <strong>You saved {formatInr(estimatedSavings)}</strong> ({kitchenConfig.pricing.estimatedSavingsRange} rider fees + lower direct menu prices).
            </div>

            <div className="mt-5">
              <ManualBookingStrip
                compact
                heading="Prefer booking by phone?"
                message="Namaskara Banuvarada Badoota! I prefer booking my order by phone/WhatsApp."
              />
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-ink-subtle">
              Your order, address, and Google Maps pin are sent instantly to our kitchen Telegram &amp; admin console.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
