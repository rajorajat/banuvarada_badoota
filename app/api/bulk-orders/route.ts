import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getCollections,
  isMongoConfigured,
  serializeBulkInquiry,
} from "@/lib/mongodb";
import { sendBulkInquiryToTelegram } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const bulkInquirySchema = z.object({
  contactName: z.string().trim().min(2, "Contact name is required").max(120),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v.replace(/\D/g, "").length >= 10,
      "Please enter a valid 10-digit phone number"
    ),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  eventType: z.enum([
    "Corporate Event",
    "Small Function",
    "Birthday",
    "Family Gathering",
    "Other",
  ]),
  eventDate: z.string().trim().min(4, "Event date is required"),
  guestCount: z.coerce
    .number()
    .int()
    .min(10, "Minimum bulk order is 10 guests")
    .max(2000),
  preferredDishes: z.string().trim().max(800).optional().nullable(),
  deliveryArea: z
    .string()
    .trim()
    .min(3, "Delivery area or pincode is required")
    .max(200),
});

function generateInquiryNumber(): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-BLK-${rand}`;
}

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Admin login required." },
      { status: 401 }
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ inquiries: [] });
  }

  const { bulkInquiries } = await getCollections();
  const docs = await bulkInquiries
    .find({})
    .sort({ created_at: -1 })
    .limit(200)
    .toArray();

  return NextResponse.json({ inquiries: docs.map(serializeBulkInquiry) });
}

export async function POST(request: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const raw = await request.json().catch(() => null);
  const parsed = bulkInquirySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid inquiry details." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const doc = {
    _id: id,
    inquiryNumber: generateInquiryNumber(),
    contactName: data.contactName,
    phone: data.phone,
    email: data.email?.trim() ? data.email.trim().toLowerCase() : null,
    eventType: data.eventType,
    eventDate: data.eventDate,
    guestCount: data.guestCount,
    preferredDishes: data.preferredDishes?.trim() || null,
    deliveryArea: data.deliveryArea,
    status: "new" as const,
    created_at: now,
    updated_at: now,
  };

  const { bulkInquiries } = await getCollections();
  await bulkInquiries.insertOne(doc);

  const serialized = serializeBulkInquiry(doc);
  await sendBulkInquiryToTelegram(serialized);

  return NextResponse.json({ inquiry: serialized }, { status: 201 });
}
