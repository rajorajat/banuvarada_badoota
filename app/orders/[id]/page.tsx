"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  RefreshCw,
  Star,
} from "lucide-react";
import { kitchenConfig } from "@/config/kitchen";
import { ORDER_STATUS_META, type Order } from "@/lib/supabase/types";
import {
  buildWhatsAppOrderUrl,
  formatInr,
  formatOrderDate,
} from "@/lib/utils";
import { OrderStatusStepper } from "@/components/OrderStatusStepper";
import { FeedbackCard } from "@/components/FeedbackCard";
import { ManualBookingStrip } from "@/components/ManualBookingStrip";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const justPlaced = searchParams.get("placed") === "1";

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOrder = useCallback(async () => {
    if (!params?.id) {
      setErrorMsg("Unable to load order right now.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(params.id)}`, {
        cache: "no-store",
      });
      const payload = (await res.json().catch(() => ({}))) as {
        order?: Order;
        error?: string;
      };

      if (!res.ok || !payload.order) {
        setErrorMsg(
          payload.error ??
            "Order not found or you do not have permission to view it."
        );
        setLoading(false);
        return;
      }

      setOrder(payload.order);
      setErrorMsg(null);
      setLoading(false);
    } catch {
      setErrorMsg("Could not load order status right now.");
      setLoading(false);
    }
  }, [params?.id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Auto-refresh order status every 10s so admin updates appear live
  useEffect(() => {
    if (!params?.id) return;
    const interval = setInterval(() => {
      fetchOrder();
    }, 10000);
    return () => clearInterval(interval);
  }, [params?.id, fetchOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-ink-muted">
        Loading your order tracker...
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-parchment-border bg-cream-card p-10">
          <h1 className="font-serif text-2xl font-semibold text-ink">
            Could not open order
          </h1>
          <p className="mt-2 text-sm text-ink-muted">{errorMsg}</p>
          <Link
            href="/account"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-cream"
          >
            Go to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const whatsAppUrl = buildWhatsAppOrderUrl(order);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>

        <button
          type="button"
          onClick={fetchOrder}
          className="inline-flex items-center gap-1.5 rounded-full border border-parchment-border bg-cream-card px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Status
        </button>
      </div>

      {/* Confirmation Banner */}
      {justPlaced && (
        <div className="mt-6 rounded-3xl border border-leaf/30 bg-leaf-soft p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-leaf" />
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Dhanyavadagalu! Your order is in.
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  Tap the button to send an instant confirmation to our kitchen WhatsApp for faster dispatch updates.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-leaf px-5 py-3 text-xs font-semibold text-cream transition-colors hover:bg-leaf-dark"
              >
                <MessageCircle className="h-4 w-4" />
                Confirm on WhatsApp
              </a>
              <a
                href="#feedback"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-leaf/30 bg-cream-card px-4 py-3 text-xs font-semibold text-ink transition-colors hover:border-ink"
              >
                <Star className="h-3.5 w-3.5 text-turmeric-dark" />
                Rate Your Feast
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Order Card */}
      <div className="mt-6 rounded-3xl border border-parchment-border bg-cream-card p-6 shadow-editorial sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-parchment-border pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-byadagi">
              Order {order.order_number}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">
              {statusMeta.label}
            </h1>
            <p className="mt-1 text-xs text-ink-subtle">
              Placed on {formatOrderDate(order.created_at)}
            </p>
            <span className="mt-2 inline-flex items-center rounded-full border border-leaf/25 bg-leaf-soft px-2.5 py-0.5 text-[11px] font-semibold text-leaf">
              Cash on Delivery
            </span>
          </div>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-leaf/30 bg-leaf-soft px-4 py-2.5 text-xs font-semibold text-leaf transition-colors hover:bg-leaf hover:text-cream"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Kitchen
          </a>
        </div>

        {/* Live Status Stepper */}
        <div className="border-b border-parchment-border py-8">
          <OrderStatusStepper status={order.status} />
        </div>

        {/* Delivery Info & Items */}
        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="rounded-2xl border border-parchment-border bg-cream p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                <MapPin className="h-3.5 w-3.5 text-byadagi" />
                {order.address_label} Address
              </p>
              <p className="mt-2 text-sm font-semibold text-ink">
                {order.customer_name}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                {order.delivery_address}
                {order.landmark ? ` (Landmark: ${order.landmark})` : ""}
              </p>
              <p className="mt-1.5 text-xs font-medium text-ink-subtle">
                Phone: {order.customer_phone}
              </p>
            </div>

            {order.cooking_notes && (
              <div className="rounded-2xl border border-parchment-border bg-cream p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-subtle">
                  Cooking Notes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink">
                  “{order.cooking_notes}”
                </p>
              </div>
            )}
          </div>

          <div className="md:col-span-7">
            <h2 className="font-serif text-lg font-semibold text-ink">
              Order Receipt
            </h2>
            <ul className="mt-3 divide-y divide-parchment-border text-sm">
              {(order.order_items ?? []).map((item) => {
                const c = item.customization;
                const details: string[] = [];
                if (c?.spiceLevel) details.push(`${c.spiceLevel} spice`);
                if (c?.sideLabel && c.sideId !== "side-none") {
                  details.push(`Side: ${c.sideLabel}`);
                }
                if (c?.addons?.length) {
                  details.push(`Add: ${c.addons.map((a) => a.label).join(", ")}`);
                }
                if (c?.cookingNote) details.push(`Note: "${c.cookingNote}"`);
                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <div>
                      <span className="text-ink">
                        {item.quantity} × {item.item_name}
                      </span>
                      {details.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-ink-subtle">
                          {details.join(" • ")}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-semibold text-ink">
                      {formatInr(item.line_total_inr)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 space-y-2 border-t border-parchment-border pt-4 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span>{formatInr(order.subtotal_inr)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Delivery ({kitchenConfig.pricing.riderNote})</span>
                <span className="font-semibold text-leaf">₹0</span>
              </div>
              <div className="flex justify-between border-t border-parchment-border pt-2.5 text-base font-bold text-ink">
                <span>Total</span>
                <span>{formatInr(order.total_inr)}</span>
              </div>
              <p className="text-xs font-medium text-leaf">
                You saved approx. {formatInr(order.estimated_savings_inr)} by ordering direct!
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Manual Booking / Help Strip */}
      <div className="mt-6">
        <ManualBookingStrip
          compact
          heading="Need help with your order?"
          message={`Namaskara Banuvarada Badoota! Checking on my order ${order.order_number}.`}
        />
      </div>

      {/* Post-Delivery Feedback Survey */}
      <FeedbackCard
        orderId={order.id}
        orderNumber={order.order_number}
        isDelivered={order.status === "delivered"}
      />
    </div>
  );
}
