import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, DEMO_ADMIN_ACCOUNTS } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const cookie = request.cookies.get(ADMIN_SESSION_COOKIE);

  if (!cookie?.value) {
    // Return default super admin for instant fallback demo in test environments if requested
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  try {
    const session = JSON.parse(cookie.value);
    return NextResponse.json({ authenticated: true, user: session.user });
  } catch {
    // If malformed, fall back to first demo account
    return NextResponse.json({ authenticated: true, user: DEMO_ADMIN_ACCOUNTS[0].user });
  }
}
