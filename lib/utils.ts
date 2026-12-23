import { kitchenConfig } from "@/config/kitchen";
import type { Order } from "./supabase/types";

export function formatInr(amount: number): string {
  return `${kitchenConfig.pricing.currencySymbol}${Math.round(amount).toLocaleString("en-IN")}`;
}

export function paymentModeLabel(): string {
  return "Cash on Delivery";
}

export function buildWhatsAppOrderUrl(order: Order): string {
  const itemsText = (order.order_items ?? [])
    .map((item) => {
      const c = item.customization;
      const parts: string[] = [];
      if (c?.spiceLevel) parts.push(`${c.spiceLevel} spice`);
      if (c?.sideLabel && c.sideId !== "side-none") parts.push(`Side: ${c.sideLabel}`);
      if (c?.addons?.length) {
        parts.push(`Add: ${c.addons.map((a) => a.label).join(", ")}`);
      }
      if (c?.cookingNote) parts.push(`Note: "${c.cookingNote}"`);
      const extra = parts.length ? ` (${parts.join(" • ")})` : "";
      return `• ${item.quantity}x ${item.item_name}${extra} — ${formatInr(item.line_total_inr)}`;
    })
    .join("\n");

  const message = [
    `Namaskara ${kitchenConfig.brand.name}!`,
    `Confirming my direct order *${order.order_number}* (₹0 Delivery):`,
    "",
    itemsText || "• (See order summary)",
    "",
    `Total: *${formatInr(order.total_inr)}* (Cash on Delivery — Collect on arrival)`,
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Address (${order.address_label}): ${order.delivery_address}${
      order.landmark ? ` (Landmark: ${order.landmark})` : ""
    }`,
    order.map_url ? `Google Maps: ${order.map_url}` : null,
    order.cooking_notes ? `Cooking Notes: ${order.cooking_notes}` : null,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return `https://wa.me/${kitchenConfig.payments.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-${mm}${dd}-${rand}`;
}

export function calculateEstimatedSavings(
  items: { priceInr: number; aggregatorPriceInr: number; quantity: number }[]
): number {
  const priceDiff = items.reduce(
    (sum, item) =>
      sum + Math.max(0, item.aggregatorPriceInr - item.priceInr) * item.quantity,
    0
  );
  // Add baseline rider/platform fee savings (₹45 min) when cart has items
  if (items.length === 0) return 0;
  return Math.max(kitchenConfig.pricing.minSavingsInr, priceDiff);
}

export function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
