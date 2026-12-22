import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { KitchenMenuItem } from "@/config/kitchen";
import { getCollections, isMongoConfigured, serializeMenuItem } from "@/lib/mongodb";

export const runtime = "nodejs";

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
  const body = (await request.json()) as Partial<KitchenMenuItem>;
  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  if (body.priceInr !== undefined) {
    updates.priceInr = Math.max(1, Math.round(Number(body.priceInr)));
  }
  if (body.aggregatorPriceInr !== undefined) {
    updates.aggregatorPriceInr = Math.max(
      1,
      Math.round(Number(body.aggregatorPriceInr))
    );
  }
  if (body.category !== undefined) updates.category = body.category;
  if (body.spiceLevel !== undefined) updates.spiceLevel = body.spiceLevel;
  if (body.prepBadge !== undefined) updates.prepBadge = body.prepBadge;
  if (body.serves !== undefined) updates.serves = body.serves;
  if (body.isAvailable !== undefined) updates.isAvailable = Boolean(body.isAvailable);
  if (body.isSignature !== undefined) updates.isSignature = Boolean(body.isSignature);

  const { menuItems } = await getCollections();
  const updated = await menuItems.findOneAndUpdate(
    { _id: id },
    { $set: updates },
    { returnDocument: "after" }
  );

  if (!updated) {
    return NextResponse.json({ error: "Dish not found." }, { status: 404 });
  }

  return NextResponse.json({ item: serializeMenuItem(updated) });
}

export async function DELETE(
  _request: NextRequest,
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
  const { menuItems } = await getCollections();
  await menuItems.deleteOne({ _id: id });
  return NextResponse.json({ ok: true });
}
