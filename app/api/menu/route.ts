import { NextResponse, type NextRequest } from "next/server";
import crypto from "node:crypto";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { kitchenConfig, type KitchenMenuItem } from "@/config/kitchen";
import {
  ensureMenuSeeded,
  getCollections,
  isMongoConfigured,
  serializeMenuItem,
} from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json({
      items: kitchenConfig.menuItems,
      source: "config",
    });
  }

  try {
    await ensureMenuSeeded();
    const { menuItems } = await getCollections();
    const docs = await menuItems.find({}).sort({ sortOrder: 1 }).toArray();
    return NextResponse.json({
      items: docs.map(serializeMenuItem),
      source: "mongodb",
    });
  } catch (err) {
    return NextResponse.json(
      {
        items: kitchenConfig.menuItems,
        source: "config",
        error: err instanceof Error ? err.message : "MongoDB read error",
      },
      { status: 200 }
    );
  }
}

export async function POST(request: NextRequest) {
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

  const body = (await request.json()) as Partial<KitchenMenuItem>;
  if (!body.name || !body.priceInr) {
    return NextResponse.json(
      { error: "Dish name and direct price are required." },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const { menuItems } = await getCollections();
  const count = await menuItems.estimatedDocumentCount();
  const directPrice = Math.max(1, Math.round(Number(body.priceInr)));
  const aggPrice = Math.max(
    directPrice,
    Math.round(Number(body.aggregatorPriceInr ?? directPrice * 1.2))
  );

  const newDoc = {
    _id: id,
    id,
    slug:
      body.slug ||
      `${body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")}-${Math.floor(Math.random() * 90 + 10)}`,
    name: body.name.trim(),
    kannadaName: (body.kannadaName || body.name).trim(),
    category: body.category ?? "Naati Curries & Gravy",
    description:
      body.description?.trim() ||
      "Freshly prepared small-batch Karnataka delicacy cooked in stone-ground masalas.",
    priceInr: directPrice,
    aggregatorPriceInr: aggPrice,
    spiceLevel: body.spiceLevel ?? "Medium",
    prepBadge: body.prepBadge?.trim() || "Small Batch",
    serves: body.serves?.trim() || "Serves 1",
    isSignature: Boolean(body.isSignature),
    isAvailable: body.isAvailable !== false,
    sortOrder: count + 1,
    visualStyle: body.visualStyle ?? "saaru",
    plateNo: String(count + 1).padStart(2, "0"),
    notes: body.notes ?? "Added via Kitchen Owner Console",
    updatedAt: new Date().toISOString(),
  };

  await menuItems.insertOne(newDoc);
  return NextResponse.json({ item: serializeMenuItem(newDoc) }, { status: 201 });
}
