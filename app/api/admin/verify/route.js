import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  MAX_OTP_ATTEMPTS,
  createSession,
  hashMatches,
  hashOtp,
  publicAdmin,
  setSessionCookie,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const requestId = String(body.requestId || "").trim();
    const otp = String(body.otp || "").trim();

    if (!requestId) {
      return NextResponse.json(
        { error: "Invalid OTP request. Please request a new OTP." },
        { status: 400 }
      );
    }
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: "Enter the 6-digit OTP." }, { status: 400 });
    }

    const db = await getDb();
    const { rows } = await db.query(`SELECT * FROM admin_otps WHERE request_id = $1`, [
      requestId,
    ]);
    const record = rows[0];
    if (!record) {
      return NextResponse.json(
        { error: "OTP request not found. Please request a new OTP." },
        { status: 400 }
      );
    }
    if (record.consumed_at) {
      return NextResponse.json(
        { error: "This OTP was already used. Please request a new one." },
        { status: 400 }
      );
    }
    if (new Date(record.expires_at).getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "This OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }
    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    if (!hashMatches(record.otp_hash, hashOtp(requestId, otp))) {
      const updated = await db.query(
        `UPDATE admin_otps SET attempts = attempts + 1 WHERE id = $1 RETURNING attempts`,
        [record.id]
      );
      const attempts = updated.rows[0]?.attempts ?? record.attempts + 1;
      const left = Math.max(0, MAX_OTP_ATTEMPTS - attempts);
      if (left <= 0) {
        return NextResponse.json(
          { error: "Too many incorrect attempts. Please request a new OTP." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: `Incorrect OTP. ${left} attempt${left === 1 ? "" : "s"} remaining.` },
        { status: 400 }
      );
    }

    // Atomically claim the OTP so it can only be used once.
    const claimed = await db.query(
      `UPDATE admin_otps SET consumed_at = NOW()
       WHERE id = $1 AND consumed_at IS NULL
       RETURNING id`,
      [record.id]
    );
    if (!claimed.rows.length) {
      return NextResponse.json(
        { error: "This OTP was already used. Please request a new one." },
        { status: 400 }
      );
    }

    let admin;
    if (record.purpose === "register") {
      const existing = await db.query(
        `SELECT id FROM admin_users WHERE email = $1 OR mobile = $2 LIMIT 1`,
        [record.email, record.mobile]
      );
      if (existing.rows.length) {
        return NextResponse.json(
          { error: "An admin with this email or mobile already exists. Please login." },
          { status: 409 }
        );
      }
      const inserted = await db.query(
        `INSERT INTO admin_users (name, email, mobile, last_login_at)
         VALUES ($1, $2, $3, NOW())
         RETURNING id, name, email, mobile, created_at, last_login_at`,
        [record.name || "Admin", record.email, record.mobile]
      );
      admin = inserted.rows[0];
    } else {
      const updated = await db.query(
        `UPDATE admin_users SET last_login_at = NOW()
         WHERE id = $1
         RETURNING id, name, email, mobile, created_at, last_login_at`,
        [record.admin_id]
      );
      admin = updated.rows[0];
      if (!admin) {
        return NextResponse.json(
          { error: "Admin account not found. Please register again." },
          { status: 404 }
        );
      }
    }

    const { token } = await createSession(admin.id);

    // Best-effort cleanup of expired OTPs/sessions.
    db.query(`DELETE FROM admin_otps WHERE expires_at < NOW() - INTERVAL '1 day'`).catch(() => {});
    db.query(`DELETE FROM admin_sessions WHERE expires_at < NOW()`).catch(() => {});

    const response = NextResponse.json({ ok: true, admin: publicAdmin(admin) });
    setSessionCookie(response, token, request);
    return response;
  } catch (err) {
    if (err?.code === "23505") {
      return NextResponse.json(
        { error: "An admin with this email or mobile already exists. Please login." },
        { status: 409 }
      );
    }
    console.error("POST /api/admin/verify failed:", err);
    return NextResponse.json(
      { error: "Could not verify OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
