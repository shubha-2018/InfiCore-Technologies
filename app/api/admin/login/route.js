import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  EMAIL_RE,
  isValidMobile,
  normalizeEmail,
  canonicalMobile,
  developerAdminConfig,
  ensureDeveloperAdmin,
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
    const config = developerAdminConfig();
    if (!config) {
      return NextResponse.json(
        {
          error:
            "Admin login is not configured. Set ADMIN_EMAIL and ADMIN_MOBILE on the server and restart.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const rawIdentifier = String(body.identifier || "").trim();
    if (!rawIdentifier) {
      return NextResponse.json(
        { error: "Enter the developer email or mobile number." },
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

    // Only the single developer account from env (ADMIN_EMAIL / ADMIN_MOBILE) exists.
    // There is no public admin registration.
    await ensureDeveloperAdmin();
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
        { error: "Invalid developer email or mobile number." },
        { status: 401 }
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
      message: "We sent a 6-digit OTP to the developer email and mobile number.",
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
