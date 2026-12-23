import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { kitchenConfig } from "@/config/kitchen";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  ensureMenuSeeded,
  getCollections,
  isMongoConfigured,
  serializeOrder,
} from "@/lib/mongodb";
import { sendOrderToTelegram } from "@/lib/telegram";
import { generateOrderNumber } from "@/lib/utils";
import type { ItemCustomization, OrderItem } from "@/lib/supabase/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ orders: [] });
  }

  const { orders } = await getCollections();
  const docs = await orders
    .find({})
    .sort({ created_at: -1 })
    .limit(300)
    .toArray();

  return NextResponse.json({ orders: docs.map(serializeOrder) });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    customer_name?: string;
    customer_email?: string;
    customer_phone?: string;
    address_label?: string;
    delivery_address?: string;
    landmark?: string | null;
    map_url?: string | null;
    cooking_notes?: string | null;
    idempotencyKey?: string | null;
    items?: {
      menu_item_id: string;
      quantity: number;
      customization?: ItemCustomization | null;
    }[];
  };

  if (!body.items || body.items.length === 0) {
    return NextResponse.json(
      { error: "Your Feast Box is empty." },
      { status: 400 }
    );
  }

  if (
    !body.customer_name?.trim() ||
    !body.customer_phone?.trim() ||
    !body.customer_email?.trim() ||
    !body.delivery_address?.trim()
  ) {
    return NextResponse.json(
      {
        error:
          "Name, Phone Number, Gmail, and Full Delivery Address are all required.",
      },
      { status: 400 }
    );
  }

  if (isMongoConfigured()) {
    await ensureMenuSeeded();
  }

  const { menuItems, orders } = isMongoConfigured()
    ? await getCollections()
    : { menuItems: null, orders: null };

  // Idempotency duplicate protection
  const idempotencyKey = body.idempotencyKey?.trim() || null;
  if (orders && idempotencyKey) {
    const existing = await orders.findOne({ idempotencyKey });
    if (existing) {
      return NextResponse.json(
        { order: serializeOrder(existing), duplicate: true },
        { status: 200 }
      );
    }
  }

  const orderId = crypto.randomUUID();
  const orderItems: OrderItem[] = [];
  let subtotalInr = 0;
  let aggregatorSubtotal = 0;

  for (const reqItem of body.items) {
    const qty = Math.max(
      1,
      Math.min(20, Math.round(Number(reqItem.quantity) || 1))
    );
    const dbDish = menuItems
      ? await menuItems.findOne({ _id: reqItem.menu_item_id })
      : null;
    const fallbackDish = kitchenConfig.menuItems.find(
      (i) => i.id === reqItem.menu_item_id
    );
    const dish = dbDish ?? fallbackDish;
    if (!dish) continue;

    const basePrice = Math.round(Number(dish.priceInr));
    const baseAggPrice = Math.round(
      Number(dish.aggregatorPriceInr ?? basePrice * 1.2)
    );

    // Authoritatively validate & price customizations server-side
    let verifiedCustomization: ItemCustomization | null = null;
    let extraPrice = 0;

    if (reqItem.customization) {
      const c = reqItem.customization;
      const validSpice = kitchenConfig.customizations.spiceLevels.includes(
        c.spiceLevel as (typeof kitchenConfig.customizations.spiceLevels)[number]
      )
        ? c.spiceLevel
        : undefined;

      const matchedSide = kitchenConfig.customizations.sides.find(
        (s) => s.id === c.sideId
      );
      if (matchedSide) {
        extraPrice += matchedSide.priceInr;
      }

      const requestedAddonIds = (c.addons ?? []).map((a) => a.id);
      const matchedAddons = kitchenConfig.customizations.addons.filter((a) =>
        requestedAddonIds.includes(a.id)
      );
      extraPrice += matchedAddons.reduce((s, a) => s + a.priceInr, 0);

      verifiedCustomization = {
        spiceLevel: validSpice,
        sideId: matchedSide?.id,
        sideLabel: matchedSide?.label,
        sidePriceInr: matchedSide?.priceInr ?? 0,
        addons: matchedAddons,
        cookingNote: c.cookingNote?.trim().slice(0, 160) || undefined,
      };
    }

    const unitPrice = basePrice + extraPrice;
    const aggPrice = baseAggPrice + extraPrice;
    const lineTotal = unitPrice * qty;

    subtotalInr += lineTotal;
    aggregatorSubtotal += aggPrice * qty;

    orderItems.push({
      id: crypto.randomUUID(),
      order_id: orderId,
      menu_item_id: dish.id,
      item_name: dish.name,
      unit_price_inr: unitPrice,
      quantity: qty,
      line_total_inr: lineTotal,
      customization: verifiedCustomization,
    });
  }

  if (orderItems.length === 0) {
    return NextResponse.json(
      { error: "Could not match any valid dishes from the menu." },
      { status: 400 }
    );
  }

  const deliveryFeeInr = kitchenConfig.pricing.directDeliveryFeeInr;
  const totalInr = subtotalInr + deliveryFeeInr;
  const estimatedSavingsInr = Math.max(
    kitchenConfig.pricing.minSavingsInr,
    aggregatorSubtotal - subtotalInr
  );

  // Strictly enforce Cash on Delivery and unpaid status server-side
  const now = new Date().toISOString();
  const orderDoc = {
    _id: orderId,
    order_number: generateOrderNumber(),
    user_id: body.customer_email.trim().toLowerCase(),
    customer_name: body.customer_name.trim(),
    customer_email: body.customer_email.trim().toLowerCase(),
    customer_phone: body.customer_phone.trim(),
    address_label: body.address_label?.trim() || "Home",
    delivery_address: body.delivery_address.trim(),
    landmark: body.landmark?.trim() || null,
    map_url: body.map_url?.trim() || null,
    cooking_notes: body.cooking_notes?.trim() || null,
    payment_mode: "cash_on_delivery" as const,
    paymentMode: "cash_on_delivery" as const,
    isPaid: false,
    idempotencyKey,
    status: "received" as const,
    subtotal_inr: subtotalInr,
    delivery_fee_inr: deliveryFeeInr,
    total_inr: totalInr,
    estimated_savings_inr: estimatedSavingsInr,
    created_at: now,
    updated_at: now,
    order_items: orderItems,
  };

  if (orders) {
    await orders.insertOne(orderDoc);
  }

  const serialized = serializeOrder(orderDoc);

  // Send order + Google Maps link + COD collection amount to Admin Telegram
  await sendOrderToTelegram(serialized);

  return NextResponse.json({ order: serialized }, { status: 201 });
}
