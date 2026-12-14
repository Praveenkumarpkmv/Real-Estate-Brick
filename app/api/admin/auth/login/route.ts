import { NextRequest, NextResponse } from "next/server";
import { DEMO_ADMIN_ACCOUNTS, ADMIN_SESSION_COOKIE } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const match = DEMO_ADMIN_ACCOUNTS.find(
      (acc) => acc.user.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!match || match.passwordHash !== password) {
      return NextResponse.json(
        { error: "Invalid administrator credentials. Please check your credentials or select a role." },
        { status: 401 }
      );
    }

    const sessionPayload = {
      user: match.user,
      token: `gp_sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    const response = NextResponse.json({
      success: true,
      user: match.user,
      token: sessionPayload.token,
    });

    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: JSON.stringify(sessionPayload),
      httpOnly: false, // Accessible to client-side auth state hook
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error during authentication.", details: String(error) },
      { status: 500 }
    );
  }
}
