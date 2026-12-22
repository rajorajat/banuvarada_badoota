import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getCollections, isMongoConfigured, serializeOrder } from "@/lib/mongodb";
import { ORDER_STATUS_FLOW, type OrderStatus } from "@/lib/supabase/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { orders } = await getCollections();
  const doc = await orders.findOne({ _id: id });

  if (!doc) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order: serializeOrder(doc) });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json()) as {
    status?: OrderStatus;
    isPaid?: boolean;
  };

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.status !== undefined) {
    if (!ORDER_STATUS_FLOW.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }
    updates.status = body.status;
  }

  if (typeof body.isPaid === "boolean") {
    updates.isPaid = body.isPaid;
  }

  if (body.status === undefined && typeof body.isPaid !== "boolean") {
    return NextResponse.json(
      { error: "Provide status or isPaid to update." },
      { status: 400 }
    );
  }

  const { orders } = await getCollections();
  const updated = await orders.findOneAndUpdate(
    { _id: id },
    { $set: updates },
    { returnDocument: "after" }
  );

  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order: serializeOrder(updated) });
}
