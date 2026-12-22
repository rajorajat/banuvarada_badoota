"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Package,
  Phone,
  Plus,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import {
  ORDER_STATUS_META,
  type Address,
  type Order,
} from "@/lib/supabase/types";
import { formatInr, formatOrderDate, paymentModeLabel } from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";
import { DemoConfigBanner } from "@/components/DemoConfigBanner";
import { GoogleGlyph } from "@/components/Navbar";
import { OrderStatusStepper } from "@/components/OrderStatusStepper";

export default function AccountPage() {
  const { user, profile, loading, isConfigured, signInWithGoogle, refreshProfile } =
    useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [fetching, setFetching] = useState(false);

  // Profile phone editing
  const [phoneInput, setPhoneInput] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneSavedMsg, setPhoneSavedMsg] = useState<string | null>(null);

  // New Address Form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrRecipient, setAddrRecipient] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrLandmark, setAddrLandmark] = useState("");
  const [addrPincode, setAddrPincode] = useState("560038");
  const [savingAddress, setSavingAddress] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const [ordersRes, addrRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/addresses", { cache: "no-store" }),
      ]);
      if (ordersRes.ok) {
        const data = (await ordersRes.json()) as { orders?: Order[] };
        setOrders(data.orders ?? []);
      }
      if (addrRes.ok) {
        const data = (await addrRes.json()) as { addresses?: Address[] };
        setAddresses(data.addresses ?? []);
      }
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (profile?.phone) {
      setPhoneInput(profile.phone);
      setAddrPhone((prev) => prev || profile.phone || "");
    }
    if (profile?.full_name) {
      setAddrRecipient((prev) => prev || profile.full_name || "");
    }
  }, [profile]);

  useEffect(() => {
    if (user) {
      loadAccountData();
    }
  }, [user, loadAccountData]);

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingPhone(true);
    setPhoneSavedMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneInput.trim() }),
    });
    setSavingPhone(false);
    if (res.ok) {
      await refreshProfile();
      setPhoneSavedMsg("Saved!");
      setTimeout(() => setPhoneSavedMsg(null), 2000);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setAddrError(null);
    setSavingAddress(true);

    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel.trim() || "Home",
        recipient_name: addrRecipient.trim() || profile?.full_name || "Customer",
        phone: addrPhone.trim(),
        address_line: addrLine.trim(),
        landmark: addrLandmark.trim() || null,
        pincode: addrPincode.trim(),
        is_default: addresses.length === 0,
      }),
    });

    setSavingAddress(false);
    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      setAddrError(payload.error ?? "Could not save address.");
      return;
    }

    setAddrLine("");
    setAddrLandmark("");
    setShowAddAddress(false);
    await loadAccountData();
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/addresses/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAccountData();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center text-sm text-ink-muted">
        Loading your kitchen account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-parchment-border bg-cream-card p-8 text-center shadow-editorial sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-parchment-border bg-cream-warm text-byadagi">
            <UserIcon className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-serif text-3xl font-semibold text-ink">
            Sign in to view your orders
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Access your saved delivery addresses, reorder past Sunday feasts, and track your delivery live.
          </p>

          {!isConfigured && (
            <div className="mt-6 text-left">
              <DemoConfigBanner />
            </div>
          )}

          <button
            type="button"
            disabled={!isConfigured}
            onClick={() => signInWithGoogle("/account")}
            className="mt-6 inline-flex items-center justify-center gap-2.5 rounded-full border border-ink/25 bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink disabled:opacity-50"
          >
            <GoogleGlyph className="h-4 w-4" />
            Sign in with Google (Gmail)
          </button>
        </div>
      </div>
    );
  }

  const avatarUrl =
    profile?.avatar_url ??
    (user.user_metadata?.avatar_url as string | undefined) ??
    (user.user_metadata?.picture as string | undefined);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-parchment-border pb-8 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={profile?.full_name ?? "User avatar"}
              className="h-14 w-14 rounded-full border border-parchment-border object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-turmeric-soft font-serif text-xl font-bold text-turmeric-dark">
              {(profile?.full_name ?? user.email ?? "U").charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-byadagi">
              My Kitchen Account
            </p>
            <h1 className="font-serif text-3xl font-semibold text-ink">
              {profile?.full_name ?? user.email?.split("@")[0]}
            </h1>
            <p className="text-xs text-ink-subtle">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSavePhone} className="flex items-center gap-2">
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Your phone number"
              className="w-44 rounded-full border border-parchment-border bg-cream-card py-2 pl-8 pr-3 text-xs text-ink focus:border-turmeric focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={savingPhone}
            className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream hover:bg-byadagi disabled:opacity-50"
          >
            {phoneSavedMsg ?? (savingPhone ? "Saving..." : "Save")}
          </button>
        </form>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Saved Delivery Addresses */}
        <section className="lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
              <MapPin className="h-4 w-4 text-byadagi" />
              Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddAddress((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-parchment-strong bg-cream-card px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              Add New
            </button>
          </div>

          {showAddAddress && (
            <form
              onSubmit={handleAddAddress}
              className="mt-4 space-y-3 rounded-2xl border border-parchment-border bg-cream-card p-5"
            >
              <div className="flex gap-2">
                {["Home", "Work", "Other"].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setAddrLabel(lbl)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      addrLabel === lbl
                        ? "border-ink bg-ink text-cream"
                        : "border-parchment-border bg-cream text-ink-muted"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={addrRecipient}
                onChange={(e) => setAddrRecipient(e.target.value)}
                placeholder="Recipient name"
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-xs text-ink focus:border-turmeric focus:outline-none"
              />
              <input
                type="tel"
                required
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="Phone number (10 digits)"
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-xs text-ink focus:border-turmeric focus:outline-none"
              />
              <textarea
                required
                rows={2}
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                placeholder="Flat / House No., Street, Area"
                className="w-full rounded-xl border border-parchment-border bg-cream px-3.5 py-2 text-xs text-ink focus:border-turmeric focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={addrLandmark}
                  onChange={(e) => setAddrLandmark(e.target.value)}
                  placeholder="Landmark (optional)"
                  className="rounded-xl border border-parchment-border bg-cream px-3 py-2 text-xs text-ink focus:border-turmeric focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={addrPincode}
                  onChange={(e) => setAddrPincode(e.target.value)}
                  placeholder="Pincode"
                  className="rounded-xl border border-parchment-border bg-cream px-3 py-2 text-xs text-ink focus:border-turmeric focus:outline-none"
                />
              </div>
              {addrError && (
                <p className="text-xs text-byadagi">{addrError}</p>
              )}
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddAddress(false)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="rounded-full bg-byadagi px-4 py-1.5 text-xs font-semibold text-cream hover:bg-byadagi-dark disabled:opacity-50"
                >
                  {savingAddress ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-4 space-y-3">
            {addresses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-parchment-strong bg-cream-card p-6 text-center text-xs text-ink-muted">
                No saved addresses yet. Add your home address for faster Sunday checkouts.
              </div>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl border border-parchment-border bg-cream-card p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-cream-warm px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink">
                      {addr.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-ink-subtle hover:text-byadagi"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink">
                    {addr.recipient_name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {addr.address_line}
                    {addr.landmark ? `, near ${addr.landmark}` : ""} —{" "}
                    {addr.pincode}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-ink-subtle">
                    {addr.phone}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Order History & Live Tracker */}
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-ink">
              <Package className="h-4 w-4 text-byadagi" />
              Past Orders &amp; Live Tracker
            </h2>
            <Link
              href="/menu"
              className="text-xs font-semibold text-byadagi hover:underline"
            >
              Order again →
            </Link>
          </div>

          {fetching ? (
            <div className="mt-4 space-y-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-2xl border border-parchment-border bg-cream-warm"
                />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-dashed border-parchment-strong bg-cream-card p-10 text-center">
              <p className="font-serif text-xl font-semibold text-ink">
                No direct orders yet
              </p>
              <p className="mt-1.5 text-sm text-ink-muted">
                Place your first Sunday feast directly for ₹0 delivery fee.
              </p>
              <Link
                href="/menu"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-byadagi px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream hover:bg-byadagi-dark"
              >
                Browse Today&apos;s Menu
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              {orders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status];
                return (
                  <article
                    key={order.id}
                    className="rounded-3xl border border-parchment-border bg-cream-card p-5 shadow-editorial sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-parchment-border pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-ink">
                            {order.order_number}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-subtle">
                          {formatOrderDate(order.created_at)} •{" "}
                          {paymentModeLabel()}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-sans text-lg font-bold text-ink">
                          {formatInr(order.total_inr)}
                        </p>
                        <p className="text-[11px] font-medium text-leaf">
                          ₹0 delivery • Saved {formatInr(order.estimated_savings_inr)}
                        </p>
                      </div>
                    </div>

                    {/* Tracker */}
                    <div className="py-5">
                      <OrderStatusStepper status={order.status} compact />
                    </div>

                    {/* Items + Link */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-parchment-border pt-4">
                      <p className="text-xs text-ink-muted">
                        {(order.order_items ?? [])
                          .map((item) => `${item.quantity}× ${item.item_name}`)
                          .join(", ")}
                      </p>
                      <Link
                        href={`/orders/${order.id}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-ink px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-cream"
                      >
                        Track &amp; Confirm
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
