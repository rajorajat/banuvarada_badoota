import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getCollections, isMongoConfigured, serializeUser } from "@/lib/mongodb";

export async function PATCH(request: NextRequest) {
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

  const body = (await request.json()) as { phone?: string };
  const phone = String(body.phone ?? "").trim();

  const { users } = await getCollections();
  const updated = await users.findOneAndUpdate(
    { _id: session.userId },
    {
      $set: {
        phone: phone || null,
        updated_at: new Date().toISOString(),
      },
    },
    { returnDocument: "after" }
  );

  if (!updated) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  return NextResponse.json({ profile: serializeUser(updated) });
}
