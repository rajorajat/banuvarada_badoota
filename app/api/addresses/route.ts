import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { getSessionUser } from "@/lib/auth";
import { getCollections, isMongoConfigured, serializeAddress } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({ addresses: [] });
  }

  const { addresses } = await getCollections();
  const docs = await addresses
    .find({ user_id: session.userId })
    .sort({ is_default: -1, created_at: -1 })
    .toArray();

  return NextResponse.json({ addresses: docs.map(serializeAddress) });
}

export async function POST(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const body = (await request.json()) as {
    label?: string;
    recipient_name?: string;
    phone?: string;
    address_line?: string;
    landmark?: string | null;
    pincode?: string;
    is_default?: boolean;
  };

  if (!body.address_line?.trim() || !body.phone?.trim()) {
    return NextResponse.json(
      { error: "Address line and phone number are required." },
      { status: 400 }
    );
  }

  const { addresses } = await getCollections();
  const existingCount = await addresses.countDocuments({
    user_id: session.userId,
  });

  const id = crypto.randomUUID();
  const doc = {
    _id: id,
    user_id: session.userId,
    label: body.label?.trim() || "Home",
    recipient_name: body.recipient_name?.trim() || session.name || "Customer",
    phone: body.phone.trim(),
    address_line: body.address_line.trim(),
    landmark: body.landmark?.trim() || null,
    pincode: body.pincode?.trim() || "560038",
    is_default: body.is_default ?? existingCount === 0,
    created_at: new Date().toISOString(),
  };

  await addresses.insertOne(doc);
  return NextResponse.json({ address: serializeAddress(doc) }, { status: 201 });
}
