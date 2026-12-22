import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getCollections, isMongoConfigured } from "@/lib/mongodb";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  const { addresses } = await getCollections();
  await addresses.deleteOne({ _id: id, user_id: session.userId });
  return NextResponse.json({ ok: true });
}
