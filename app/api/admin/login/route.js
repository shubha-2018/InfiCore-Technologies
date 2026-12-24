import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  EMAIL_RE,
  isValidMobile,
  normalizeEmail,
  canonicalMobile,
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
    const rawIdentifier = String(body.identifier || "").trim();
    if (!rawIdentifier) {
      return NextResponse.json(
        { error: "Enter your registered email or mobile number." },
        { status: 400 }
      );
    }

    const isEmail = rawIdentifier.includes("@");
    const email = isEmail ? normalizeEmail(rawIdentifier) : "";
    const mobile = isEmail ? "" : canonicalMobile(rawIdentifier);

    if (isEmail && !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!isEmail && !isValidMobile(mobile)) {
      return NextResponse.json(
        { error: "Please enter a valid mobile number (10–15 digits)." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const { rows } = isEmail
      ? await db.query(
          `SELECT id, name, email, mobile FROM admin_users WHERE email = $1 LIMIT 1`,
          [email]
        )
      : await db.query(
          `SELECT id, name, email, mobile FROM admin_users WHERE mobile = $1 LIMIT 1`,
          [mobile]
        );

    const user = rows[0];
    if (!user) {
      return NextResponse.json(
        { error: "No admin account found for this email or mobile number. Please register first." },
        { status: 404 }
      );
    }

    const { requestId, otp } = await issueOtp({
      purpose: "login",
      adminId: user.id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
    });

    const payload = {
      ok: true,
      requestId,
      purpose: "login",
      sentTo: { email: maskEmail(user.email), mobile: maskMobile(user.mobile) },
      expiresInSeconds: OTP_TTL_SECONDS,
      message: "We sent a 6-digit OTP to your registered email and mobile number.",
    };
    if (otpDemoMode()) payload.devOtp = otp;

    return NextResponse.json(payload);
  } catch (err) {
    console.error("POST /api/admin/login failed:", err);
    return NextResponse.json(
      { error: "Could not send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
