import { NextResponse } from "next/server";
import { getSessionAdmin, publicAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const admin = await getSessionAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }
    return NextResponse.json({ ok: true, admin: publicAdmin(admin) });
  } catch (err) {
    console.error("GET /api/admin/me failed:", err);
    return NextResponse.json({ error: "Could not check session." }, { status: 500 });
  }
}
