import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  ensureFeedbackIndex,
  getCollections,
  isMongoConfigured,
  serializeFeedback,
} from "@/lib/mongodb";
import { sendFeedbackToTelegram } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const feedbackSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required"),
  overallRating: z.coerce.number().int().min(1).max(5),
  spiceBalance: z.enum(["Loved it", "Too mild", "Too spicy", "Just right"]),
  deliveryRating: z.coerce.number().int().min(1).max(5),
  wouldOrderAgain: z.enum(["Yes", "Maybe"]),
  comment: z.string().trim().max(600).optional().nullable(),
});

export async function GET(request: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const orderId = new URL(request.url).searchParams.get("orderId")?.trim();

  // Public check for a specific order (so /orders/[id] knows if already rated)
  if (orderId) {
    const { feedback } = await getCollections();
    const doc = await feedback.findOne({ orderId });
    return NextResponse.json({
      submitted: Boolean(doc),
      feedback: doc ? serializeFeedback(doc) : null,
    });
  }

  // Listing all feedback requires admin session
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Admin login required." },
      { status: 401 }
    );
  }

  const { feedback } = await getCollections();
  const docs = await feedback
    .find({})
    .sort({ created_at: -1 })
    .limit(300)
    .toArray();
  const items = docs.map(serializeFeedback);
  const totalCount = items.length;
  const averageOverall =
    totalCount > 0
      ? Math.round(
          (items.reduce((s, f) => s + f.overallRating, 0) / totalCount) * 10
        ) / 10
      : 0;
  const averageDelivery =
    totalCount > 0
      ? Math.round(
          (items.reduce((s, f) => s + f.deliveryRating, 0) / totalCount) * 10
        ) / 10
      : 0;

  return NextResponse.json({
    feedback: items,
    stats: { totalCount, averageOverall, averageDelivery },
  });
}

export async function POST(request: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const raw = await request.json().catch(() => null);
  const parsed = feedbackSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid feedback input." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  await ensureFeedbackIndex();
  const { orders, feedback } = await getCollections();

  // Verify the order exists
  const orderDoc = await orders.findOne({ _id: data.orderId });
  if (!orderDoc) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  // Duplicate check before insert
  const existing = await feedback.findOne({ orderId: data.orderId });
  if (existing) {
    return NextResponse.json(
      { error: "Feedback has already been submitted for this order." },
      { status: 409 }
    );
  }

  const feedbackId = crypto.randomUUID();
  const doc = {
    _id: feedbackId,
    orderId: data.orderId,
    orderNumber: orderDoc.order_number,
    customerName: orderDoc.customer_name,
    overallRating: data.overallRating,
    spiceBalance: data.spiceBalance,
    deliveryRating: data.deliveryRating,
    wouldOrderAgain: data.wouldOrderAgain,
    comment: data.comment?.trim() || null,
    created_at: new Date().toISOString(),
  };

  try {
    await feedback.insertOne(doc);
  } catch (err) {
    const code = (err as { code?: number })?.code;
    if (code === 11000) {
      return NextResponse.json(
        { error: "Feedback has already been submitted for this order." },
        { status: 409 }
      );
    }
    throw err;
  }

  const serialized = serializeFeedback(doc);
  await sendFeedbackToTelegram(serialized);

  return NextResponse.json({ feedback: serialized }, { status: 201 });
}
