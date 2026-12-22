import { NextResponse, type NextRequest } from "next/server";
import {
  attachAdminCookie,
  signAdminToken,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    username?: string;
    password?: string;
  };

  const username = String(body.username ?? "");
  const password = String(body.password ?? "");

  if (!username || !password || !verifyAdminCredentials(username, password)) {
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const token = await signAdminToken(username.trim());
  const res = NextResponse.json({ ok: true });
  attachAdminCookie(res, token);
  return res;
}
