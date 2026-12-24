import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  EMAIL_RE,
  isValidMobile,
  normalizeEmail,
  canonicalMobile,
  isRegistrationAllowed,
  issueOtp,
  maskEmail,
  maskMobile,
  otpDemoMode,
  OTP_TTL_SECONDS,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim().slice(0, 80) || "Admin";
    const email = normalizeEmail(body.email);
    const mobile = canonicalMobile(body.mobile);

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!isValidMobile(mobile)) {
      return NextResponse.json(
        { error: "Please enter a valid mobile number (10–15 digits, e.g. +91 98765 43210)." },
        { status: 400 }
      );
    }
    if (!isRegistrationAllowed(email, mobile)) {
      return NextResponse.json(
        { error: "This email or mobile number is not allowed to register as admin." },
        { status: 403 }
      );
    }

    const db = await getDb();
    const existing = await db.query(
      `SELECT id, email, mobile FROM admin_users WHERE email = $1 OR mobile = $2 LIMIT 1`,
      [email, mobile]
    );
    if (existing.rows.length) {
      const match = existing.rows[0];
      const which = match.email === email ? "Email" : "Mobile number";
      return NextResponse.json(
        { error: `${which} is already registered. Please login instead.` },
        { status: 409 }
      );
    }

    const { requestId, otp } = await issueOtp({ purpose: "register", name, email, mobile });

    const payload = {
      ok: true,
      requestId,
      purpose: "register",
      sentTo: { email: maskEmail(email), mobile: maskMobile(mobile) },
      expiresInSeconds: OTP_TTL_SECONDS,
      message: "We sent a 6-digit OTP to your email and mobile number.",
    };
    if (otpDemoMode()) payload.devOtp = otp;

    return NextResponse.json(payload);
  } catch (err) {
    console.error("POST /api/admin/register failed:", err);
    return NextResponse.json(
      { error: "Could not send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
