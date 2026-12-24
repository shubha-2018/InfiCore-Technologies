import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  EMAIL_RE,
  canonicalMobile,
  getSessionAdmin,
  isValidMobile,
  normalizeEmail,
  publicAdmin,
} from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** List all admin users. Requires an authenticated admin session. */
export async function GET(request) {
  try {
    const current = await getSessionAdmin(request);
    if (!current) {
      return NextResponse.json({ error: "Unauthorized. Please login as admin." }, { status: 401 });
    }

    const db = await getDb();
    const { rows } = await db.query(
      `SELECT id, name, email, mobile, created_at, last_login_at
       FROM admin_users
       ORDER BY id ASC`
    );

    return NextResponse.json({
      ok: true,
      users: rows.map(publicAdmin),
      total: rows.length,
      currentAdminId: current.id,
    });
  } catch (err) {
    console.error("GET /api/admin/users failed:", err);
    return NextResponse.json({ error: "Could not load admin users right now." }, { status: 500 });
  }
}

/** Add a new admin user with email + mobile. Requires an authenticated admin session. */
export async function POST(request) {
  try {
    const current = await getSessionAdmin(request);
    if (!current) {
      return NextResponse.json({ error: "Unauthorized. Please login as admin." }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const name = String(body.name || "").trim().slice(0, 80) || "Admin";
    const email = normalizeEmail(body.email);
    const mobile = canonicalMobile(body.mobile);

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!isValidMobile(mobile)) {
      return NextResponse.json(
        { error: "Please enter a valid mobile number (10–15 digits)." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existing = await db.query(
      `SELECT id, email, mobile FROM admin_users
       WHERE email = $1 OR mobile = $2
       LIMIT 1`,
      [email, mobile]
    );
    if (existing.rows.length) {
      const row = existing.rows[0];
      const message =
        normalizeEmail(row.email) === email
          ? "An admin with this email already exists."
          : "An admin with this mobile number already exists.";
      return NextResponse.json({ error: message }, { status: 409 });
    }

    try {
      const inserted = await db.query(
        `INSERT INTO admin_users (name, email, mobile)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, mobile, created_at, last_login_at`,
        [name, email, mobile]
      );
      const user = publicAdmin(inserted.rows[0]);
      return NextResponse.json(
        {
          ok: true,
          user,
          message: `Admin user added: ${user.email} · ${user.mobile}`,
        },
        { status: 201 }
      );
    } catch (err) {
      if (err?.code === "23505") {
        return NextResponse.json(
          { error: "An admin with this email or mobile number already exists." },
          { status: 409 }
        );
      }
      throw err;
    }
  } catch (err) {
    console.error("POST /api/admin/users failed:", err);
    return NextResponse.json({ error: "Could not add admin user right now." }, { status: 500 });
  }
}
