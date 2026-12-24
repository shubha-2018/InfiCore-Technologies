import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { clearSessionCookie, getSessionToken, hashToken } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const token = getSessionToken(request);
    if (token) {
      const db = await getDb();
      await db.query(`DELETE FROM admin_sessions WHERE token_hash = $1`, [hashToken(token)]);
    }
  } catch (err) {
    console.error("POST /api/admin/logout failed:", err);
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response, request);
  return response;
}
