import { kitchenConfig } from "@/config/kitchen";
import type { BulkInquiry, Feedback, Order } from "@/lib/supabase/types";
import { formatInr } from "@/lib/utils";

export function isTelegramConfigured(): boolean {
  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_ADMIN_CHAT_ID
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendTelegramHtml(html: string): Promise<{
  sent: boolean;
  error?: string;
}> {
  if (!isTelegramConfigured()) {
    return { sent: false, error: "Telegram env vars not configured" };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN as string;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID as string;

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: html,
          parse_mode: "HTML",
          disable_web_page_preview: false,
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return { sent: false, error: errText };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Telegram request failed",
    };
  }
}

export async function sendOrderToTelegram(order: Order) {
  const itemsLines = (order.order_items ?? [])
    .map((item) => {
      const c = item.customization;
      const details: string[] = [];
      if (c?.spiceLevel) details.push(`${c.spiceLevel} spice`);
      if (c?.sideLabel && c.sideId !== "side-none") details.push(`Side: ${c.sideLabel}`);
      if (c?.addons?.length) {
        details.push(`Add: ${c.addons.map((a) => a.label).join(", ")}`);
      }
      if (c?.cookingNote) details.push(`Note: "${c.cookingNote}"`);
      const detailLine = details.length
        ? `\n   <i>(${escapeHtml(details.join(" • "))})</i>`
        : "";
      return `• ${item.quantity}x ${escapeHtml(item.item_name)} — ${formatInr(item.line_total_inr)}${detailLine}`;
    })
    .join("\n");

  const phoneClean = order.customer_phone.replace(/[^\d+]/g, "");

  const lines = [
    `🍛 <b>NEW DIRECT ORDER — ${escapeHtml(kitchenConfig.brand.name)}</b>`,
    `Order: <b>${escapeHtml(order.order_number)}</b>`,
    `Payment: Cash on Delivery — Collect <b>${formatInr(order.total_inr)}</b>`,
    `Delivery: ₹0 (Own kitchen rider)`,
    "",
    `👤 <b>Name:</b> ${escapeHtml(order.customer_name)}`,
    `📞 <b>Phone:</b> <a href="tel:${escapeHtml(phoneClean)}">${escapeHtml(order.customer_phone)}</a>`,
    `✉️ <b>Gmail:</b> ${escapeHtml(order.customer_email)}`,
    `🏠 <b>Address (${escapeHtml(order.address_label)}):</b> ${escapeHtml(order.delivery_address)}${
      order.landmark ? ` (Landmark: ${escapeHtml(order.landmark)})` : ""
    }`,
    order.map_url
      ? `📍 <b>Google Maps:</b> <a href="${escapeHtml(order.map_url)}">Open Pin</a>`
      : "📍 <b>Google Maps:</b> Not shared",
    order.cooking_notes
      ? `📝 <b>Notes:</b> ${escapeHtml(order.cooking_notes)}`
      : null,
    "",
    `<b>Items:</b>`,
    itemsLines,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return sendTelegramHtml(lines);
}

export async function sendFeedbackToTelegram(fb: Feedback) {
  const stars = "⭐".repeat(Math.max(1, Math.min(5, fb.overallRating)));
  const deliveryStars = "⭐".repeat(Math.max(1, Math.min(5, fb.deliveryRating)));

  const lines = [
    `💬 <b>NEW CUSTOMER FEEDBACK — ${escapeHtml(kitchenConfig.brand.name)}</b>`,
    `Order: <b>${escapeHtml(fb.orderNumber)}</b>`,
    `👤 <b>Customer:</b> ${escapeHtml(fb.customerName)}`,
    "",
    `<b>Overall Rating:</b> ${stars} (${fb.overallRating}/5)`,
    `<b>Taste &amp; Spice:</b> ${escapeHtml(fb.spiceBalance)}`,
    `<b>Delivery &amp; Packing:</b> ${deliveryStars} (${fb.deliveryRating}/5)`,
    `<b>Order Direct Again?:</b> ${escapeHtml(fb.wouldOrderAgain)}`,
    fb.comment
      ? `📝 <b>Comment:</b> ${escapeHtml(fb.comment)}`
      : `📝 <b>Comment:</b> (none)`,
  ].join("\n");

  return sendTelegramHtml(lines);
}

export async function sendBulkInquiryToTelegram(inquiry: BulkInquiry) {
  const phoneClean = inquiry.phone.replace(/[^\d+]/g, "");

  const lines = [
    `🎉 <b>NEW BULK ORDER INQUIRY — ${escapeHtml(kitchenConfig.brand.name)}</b>`,
    `Inquiry: <b>${escapeHtml(inquiry.inquiryNumber)}</b>`,
    "",
    `👤 <b>Contact:</b> ${escapeHtml(inquiry.contactName)}`,
    `📞 <b>Phone:</b> <a href="tel:${escapeHtml(phoneClean)}">${escapeHtml(inquiry.phone)}</a>`,
    inquiry.email ? `✉️ <b>Email:</b> ${escapeHtml(inquiry.email)}` : null,
    `🎊 <b>Event Type:</b> ${escapeHtml(inquiry.eventType)}`,
    `📅 <b>Event Date:</b> ${escapeHtml(inquiry.eventDate)}`,
    `👥 <b>Guest Count:</b> ${inquiry.guestCount} guests`,
    `📍 <b>Area / Pincode:</b> ${escapeHtml(inquiry.deliveryArea)}`,
    inquiry.preferredDishes
      ? `🍛 <b>Preferred Dishes / Notes:</b> ${escapeHtml(inquiry.preferredDishes)}`
      : null,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

  return sendTelegramHtml(lines);
}
