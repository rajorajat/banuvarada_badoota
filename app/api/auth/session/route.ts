import { NextResponse } from "next/server";
import { getSessionUser, isGoogleAuthConfigured } from "@/lib/auth";
import { getCollections, isMongoConfigured, serializeUser } from "@/lib/mongodb";
import type { Profile } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const mongoConfigured = isMongoConfigured();
  const googleConfigured = isGoogleAuthConfigured();
  const configured = mongoConfigured && googleConfigured;

  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({
      user: null,
      profile: null,
      mongoConfigured,
      googleConfigured,
      isConfigured: configured,
    });
  }

  let profile: Profile = {
    id: session.userId,
    email: session.email,
    full_name: session.name,
    avatar_url: session.avatarUrl,
    phone: null,
    created_at: new Date().toISOString(),
  };

  if (mongoConfigured) {
    try {
      const { users } = await getCollections();
      const doc = await users.findOne({ _id: session.userId });
      if (doc) {
        profile = serializeUser(doc);
      }
    } catch {
      // Return session fallback profile if Mongo is temporarily unreachable
    }
  }

  return NextResponse.json({
    user: {
      id: session.userId,
      email: session.email,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
    },
    profile,
    mongoConfigured,
    googleConfigured,
    isConfigured: configured,
  });
}
