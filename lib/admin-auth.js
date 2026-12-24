import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import { EMAIL_RE, isValidMobile, normalizeEmail, canonicalMobile } from "@/lib/validation";

export {
  EMAIL_RE,
  normalizeEmail,
  normalizeMobile,
  canonicalMobile,
  isValidMobile,
} from "@/lib/validation";

export const ADMIN_COOKIE = "inficore_admin_session";
export const OTP_TTL_SECONDS = 5 * 60;
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
export const MAX_OTP_ATTEMPTS = 5;

function secret() {
  // ADMIN_KEY is a server-side secret used to pepper OTP and session hashes.
  return process.env.ADMIN_KEY || "inficore-local-dev-secret-change-me";
}

export function otpDemoMode() {
  return (
    process.env.OTP_DEMO_MODE === "true" ||
    (process.env.OTP_DEMO_MODE !== "false" && process.env.NODE_ENV !== "production")
  );
}

export function generateOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashOtp(requestId, otp) {
  return crypto.createHmac("sha256", secret()).update(`${requestId}:${otp}`).digest("hex");
}

export function hashToken(token) {
  return crypto.createHmac("sha256", secret()).update(`session:${token}`).digest("hex");
}

export function hashMatches(expected, actual) {
  const a = Buffer.from(String(expected || ""));
  const b = Buffer.from(String(actual || ""));
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b);
}

export function maskEmail(email) {
  const [user, domain] = String(email || "").split("@");
  if (!domain) return String(email || "");
  const visible = user.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(2, user.length - visible.length))}@${domain}`;
}

export function maskMobile(mobile) {
  const value = String(mobile || "");
  if (value.length <= 4) return value;
  return `${"*".repeat(Math.min(6, value.length - 4))}${value.slice(-4)}`;
}

/** Reads the single developer admin account configured through environment variables. */
export function developerAdminConfig() {
  const name = String(process.env.ADMIN_NAME || "Developer").trim().slice(0, 80) || "Developer";
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const mobile = canonicalMobile(process.env.ADMIN_MOBILE);
  if (!EMAIL_RE.test(email) || !isValidMobile(mobile)) return null;
  return { name, email, mobile };
}

/**
 * Ensures the developer account configured through `ADMIN_EMAIL`, `ADMIN_MOBILE`
 * and `ADMIN_NAME` exists. Other admin users added from the dashboard Users tab
 * are kept untouched.
 */
export async function ensureDeveloperAdmin() {
  const config = developerAdminConfig();
  if (!config) return null;
  const db = await getDb();

  const existing = await db.query(`SELECT id FROM admin_users WHERE email = $1 LIMIT 1`, [
    config.email,
  ]);

  if (existing.rows.length) {
    const id = existing.rows[0].id;
    try {
      await db.query(`UPDATE admin_users SET name = $1, mobile = $2 WHERE id = $3`, [
        config.name,
        config.mobile,
        id,
      ]);
    } catch (err) {
      // Another admin already uses this mobile number; keep that number as-is.
      if (err?.code !== "23505") throw err;
      await db.query(`UPDATE admin_users SET name = $1 WHERE id = $2`, [config.name, id]);
    }
    return id;
  }

  // Developer credentials changed — create the new developer account (existing
  // admins added from the dashboard are not removed).
  try {
    const inserted = await db.query(
      `INSERT INTO admin_users (name, email, mobile) VALUES ($1, $2, $3) RETURNING id`,
      [config.name, config.email, config.mobile]
    );
    return inserted.rows[0]?.id ?? null;
  } catch (err) {
    if (err?.code === "23505") {
      const byEmail = await db.query(`SELECT id FROM admin_users WHERE email = $1 LIMIT 1`, [
        config.email,
      ]);
      if (byEmail.rows.length) return byEmail.rows[0].id;
    }
    throw err;
  }
}

/** Creates a hashed, single-use OTP record and returns the plain OTP for delivery. */
export async function issueOtp({ purpose, adminId = null, name = "", email, mobile }) {
  const db = await getDb();
  const requestId = crypto.randomUUID();
  const otp = generateOtp();
  const otpHash = hashOtp(requestId, otp);
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

  // Invalidate any previous pending OTP for this purpose + email.
  await db.query(
    `UPDATE admin_otps
     SET consumed_at = NOW()
     WHERE purpose = $1 AND consumed_at IS NULL AND email = $2`,
    [purpose, email]
  );

  await db.query(
    `INSERT INTO admin_otps
       (request_id, purpose, admin_id, name, email, mobile, otp_hash, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [requestId, purpose, adminId, name, email, mobile, otpHash, expiresAt]
  );

  // Server-side log so the developer can read the OTP from the terminal if needed.
  console.log(
    `[admin-auth] ${purpose} OTP for ${email} / ${mobile}: ${otp} (valid ${OTP_TTL_SECONDS / 60} min)`
  );

  return { requestId, otp, expiresAt };
}

export async function createSession(adminId) {
  const db = await getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await db.query(
    `INSERT INTO admin_sessions (token_hash, admin_id, expires_at) VALUES ($1, $2, $3)`,
    [tokenHash, adminId, expiresAt]
  );

  return { token, expiresAt };
}

export function isSecureRequest(request) {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function setSessionCookie(response, token, request) {
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(response, request) {
  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureRequest(request),
    path: "/",
    maxAge: 0,
  });
}

export function getSessionToken(request) {
  return request.cookies?.get(ADMIN_COOKIE)?.value || "";
}

/** Returns the logged-in admin row for the request cookie, or null. */
export async function getSessionAdmin(request) {
  const token = getSessionToken(request);
  if (!token) return null;
  const db = await getDb();
  const { rows } = await db.query(
    `SELECT a.id, a.name, a.email, a.mobile, a.created_at, a.last_login_at,
            s.expires_at AS session_expires_at
     FROM admin_sessions s
     JOIN admin_users a ON a.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [hashToken(token)]
  );
  return rows[0] || null;
}

export function publicAdmin(admin) {
  if (!admin) return null;
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    mobile: admin.mobile,
    created_at: admin.created_at,
    last_login_at: admin.last_login_at,
  };
}
