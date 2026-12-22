import { NextResponse, type NextRequest } from "next/server";
import {
  attachSessionCookie,
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { getCollections, isMongoConfigured } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || url.origin;
  const code = url.searchParams.get("code");
  const returnedState = url.searchParams.get("state");
  const googleError = url.searchParams.get("error");

  const storedState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;
  const storedNext = request.cookies.get(OAUTH_NEXT_COOKIE_NAME)?.value;
  const nextPath = storedNext && storedNext.startsWith("/") ? storedNext : "/account";

  const clearTempCookies = (res: NextResponse) => {
    res.cookies.set(OAUTH_STATE_COOKIE_NAME, "", { path: "/", maxAge: 0 });
    res.cookies.set(OAUTH_NEXT_COOKIE_NAME, "", { path: "/", maxAge: 0 });
    return res;
  };

  if (googleError) {
    return clearTempCookies(
      NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(googleError)}`
      )
    );
  }

  if (!code || !returnedState || !storedState || returnedState !== storedState) {
    return clearTempCookies(
      NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(
          "Invalid or expired Google login state. Please try again."
        )}`
      )
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID as string,
        client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      throw new Error("Failed to exchange Google authorization code.");
    }

    const tokens = (await tokenRes.json()) as { access_token?: string };
    if (!tokens.access_token) {
      throw new Error("Missing Google access token.");
    }

    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      throw new Error("Failed to read Google profile details.");
    }

    const profileData = (await userInfoRes.json()) as {
      sub: string;
      email: string;
      name?: string;
      picture?: string;
    };

    const userId = `google:${profileData.sub}`;
    const email = profileData.email.toLowerCase();
    const fullName = profileData.name ?? email.split("@")[0];
    const avatarUrl = profileData.picture ?? null;
    const now = new Date().toISOString();

    if (isMongoConfigured()) {
      const { users } = await getCollections();
      await users.updateOne(
        { _id: userId },
        {
          $set: {
            email,
            full_name: fullName,
            avatar_url: avatarUrl,
            updated_at: now,
          },
          $setOnInsert: {
            phone: null,
            created_at: now,
          },
        },
        { upsert: true }
      );
    }

    const token = await signSessionToken({
      userId,
      email,
      name: fullName,
      avatarUrl,
    });

    const res = clearTempCookies(NextResponse.redirect(`${origin}${nextPath}`));
    attachSessionCookie(res, token);
    return res;
  } catch (err) {
    return clearTempCookies(
      NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(
          err instanceof Error ? err.message : "Google sign-in failed."
        )}`
      )
    );
  }
}
