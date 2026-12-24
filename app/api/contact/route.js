import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionAdmin } from "@/lib/admin-auth";
import { EMAIL_RE, isValidMobile, normalizeEmail, normalizeMobile } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Admin-only: list contact enquiries for the logged-in admin session.
export async function GET(request) {
  try {
    const admin = await getSessionAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: "Please login as admin to view enquiries." },
        { status: 401 }
      );
    }

    const db = await getDb();
    const [list, count] = await Promise.all([
      db.query(
        `SELECT id, name, email, phone, service, budget, message, created_at
         FROM contact_enquiries
         ORDER BY created_at DESC, id DESC
         LIMIT 200`
      ),
      db.query(`SELECT COUNT(*)::int AS total FROM contact_enquiries`),
    ]);

    return NextResponse.json({
      ok: true,
      total: count.rows[0]?.total ?? list.rows.length,
      source: db.kind,
      enquiries: list.rows,
    });
  } catch (err) {
    console.error("GET /api/contact failed:", err);
    return NextResponse.json(
      { error: "Could not load enquiries right now." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = normalizeEmail(body.email);
    const phone = normalizeMobile(body.phone);
    const service = String(body.service || "").trim();
    const budget = String(body.budget || "").trim();
    const message = String(body.message || "").trim();

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (!isValidMobile(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid contact number (10–15 digits)." },
        { status: 400 }
      );
    }
    if (!service) {
      return NextResponse.json({ error: "Please select a service." }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please provide a few more details about your project." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const { rows } = await db.query(
      `INSERT INTO contact_enquiries (name, email, phone, service, budget, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, created_at`,
      [name, email, phone, service, budget || null, message]
    );

    return NextResponse.json({ ok: true, id: rows[0].id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact failed:", err);
    return NextResponse.json(
      { error: "We could not save your enquiry right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
