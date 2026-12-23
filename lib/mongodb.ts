import { MongoClient, type Db, type Collection } from "mongodb";
import {
  kitchenConfig,
  MENU_SEED_VERSION,
  type KitchenMenuItem,
} from "@/config/kitchen";
import type {
  Address,
  BulkInquiry,
  Feedback,
  Order,
  Profile,
} from "@/lib/supabase/types";

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI;
  return Boolean(
    uri &&
      (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")) &&
      !uri.includes("<password>") &&
      !uri.includes("your-cluster")
  );
}

const DB_NAME = process.env.MONGODB_DB_NAME || "banuvarada_badoota";

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined;
  var __menuSeeded: boolean | undefined;
  var __feedbackIndexEnsured: boolean | undefined;
}

export async function getMongoDb(): Promise<Db> {
  if (!isMongoConfigured()) {
    throw new Error(
      "MONGODB_URI is not configured. Add it to .env / .env.local (or Vercel Environment Variables)."
    );
  }

  if (!global.__mongoClientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI as string, {
      maxPoolSize: 10,
    });
    global.__mongoClientPromise = client.connect();
  }

  const client = await global.__mongoClientPromise;
  return client.db(DB_NAME);
}

export interface UserDoc extends Omit<Profile, "id"> {
  _id: string;
}

export interface MenuItemDoc extends KitchenMenuItem {
  _id: string;
  updatedAt?: string;
}

export interface AddressDoc extends Omit<Address, "id"> {
  _id: string;
}

export interface OrderDoc extends Omit<Order, "id"> {
  _id: string;
}

export interface FeedbackDoc extends Omit<Feedback, "id"> {
  _id: string;
}

export interface BulkInquiryDoc extends Omit<BulkInquiry, "id"> {
  _id: string;
}

export async function getCollections(): Promise<{
  users: Collection<UserDoc>;
  menuItems: Collection<MenuItemDoc>;
  addresses: Collection<AddressDoc>;
  orders: Collection<OrderDoc>;
  feedback: Collection<FeedbackDoc>;
  bulkInquiries: Collection<BulkInquiryDoc>;
}> {
  const db = await getMongoDb();
  return {
    users: db.collection<UserDoc>("users"),
    menuItems: db.collection<MenuItemDoc>("menu_items"),
    addresses: db.collection<AddressDoc>("addresses"),
    orders: db.collection<OrderDoc>("orders"),
    feedback: db.collection<FeedbackDoc>("feedback"),
    bulkInquiries: db.collection<BulkInquiryDoc>("bulk_inquiries"),
  };
}

/**
 * Ensures unique index on feedback.orderId so each order can submit feedback once.
 */
export async function ensureFeedbackIndex(): Promise<void> {
  if (global.__feedbackIndexEnsured) return;
  const { feedback } = await getCollections();
  await feedback.createIndex({ orderId: 1 }, { unique: true }).catch(() => {
    // Ignore if index already exists
  });
  global.__feedbackIndexEnsured = true;
}

/**
 * Automatically seeds MongoDB `menu_items` from `/config/kitchen.ts` on first read
 * or when `MENU_SEED_VERSION` advances (e.g., when switching to the official menu poster).
 */
export async function ensureMenuSeeded(): Promise<void> {
  if (global.__menuSeeded) return;
  const db = await getMongoDb();
  const metaCol = db.collection<{ _id: string; version: number }>("app_meta");
  const { menuItems } = await getCollections();

  const meta = await metaCol.findOne({ _id: "menu_seed" });
  const count = await menuItems.estimatedDocumentCount();

  if (count === 0 || !meta || meta.version < MENU_SEED_VERSION) {
    const now = new Date().toISOString();
    const docs: MenuItemDoc[] = kitchenConfig.menuItems.map((item) => ({
      ...item,
      _id: item.id,
      updatedAt: now,
    }));
    await menuItems.deleteMany({});
    await menuItems.insertMany(docs, { ordered: false }).catch(() => {
      // Ignore duplicate key race across cold-start workers
    });
    await metaCol.updateOne(
      { _id: "menu_seed" },
      { $set: { version: MENU_SEED_VERSION } },
      { upsert: true }
    );
  }
  global.__menuSeeded = true;
}

export function serializeUser(doc: UserDoc): Profile {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export function serializeMenuItem(doc: MenuItemDoc): KitchenMenuItem {
  return {
    id: doc.id ?? doc._id,
    slug: doc.slug,
    name: doc.name,
    kannadaName: doc.kannadaName,
    category: doc.category,
    description: doc.description,
    priceInr: Number(doc.priceInr),
    aggregatorPriceInr: Number(doc.aggregatorPriceInr),
    spiceLevel: doc.spiceLevel,
    prepBadge: doc.prepBadge,
    serves: doc.serves,
    isSignature: Boolean(doc.isSignature),
    isAvailable: Boolean(doc.isAvailable),
    sortOrder: Number(doc.sortOrder ?? 0),
    imageUrl: doc.imageUrl,
    visualStyle: doc.visualStyle ?? "saaru",
    plateNo: doc.plateNo ?? "00",
    notes: doc.notes ?? "Home-crafted Karnataka batch",
  };
}

export function serializeAddress(doc: AddressDoc): Address {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export function serializeOrder(doc: OrderDoc): Order {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export function serializeFeedback(doc: FeedbackDoc): Feedback {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export function serializeBulkInquiry(doc: BulkInquiryDoc): BulkInquiry {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}
