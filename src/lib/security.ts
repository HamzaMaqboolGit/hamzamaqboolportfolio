import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const sessionCookie =
  process.env.NODE_ENV === "production"
    ? "__Host-portfolio-session"
    : "portfolio-session";
function sessionDays(preference: any, remember = true) {
  const configured = Number(preference?.sessionDurationDays || process.env.SESSION_DURATION_DAYS || 365);
  const days = Number.isFinite(configured) ? Math.min(3650, Math.max(1, configured)) : 365;
  return remember ? days : Math.min(days, 7);
}
export async function getAdmin() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (!token) return null;
  const rows = await db.$queryRaw(
    "SELECT a.*, s.id AS sessionId, s.remember AS sessionRemember FROM `Session` s INNER JOIN `Admin` a ON a.id = s.adminId WHERE s.tokenHash = ? AND s.expiresAt > ? LIMIT 1",
    [digest(token), new Date()],
  );
  const admin = rows[0];
  if (!admin) return null;
  const preference = await db.adminPreference.findUnique({ where: { adminId: admin.id } });
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * sessionDays(preference, Boolean(admin.sessionRemember)));
  await db.$queryRaw("UPDATE `Session` SET `expiresAt` = ?, `lastSeenAt` = ? WHERE `id` = ?", [expiresAt, new Date(), admin.sessionId]);
  return admin;
}
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}
export async function createSession(adminId: string, options: { remember?: boolean; request?: Request } = {}) {
  const token = randomBytes(32).toString("hex");
  const preference = await db.adminPreference.findUnique({ where: { adminId } });
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * sessionDays(preference, options.remember !== false));
  await db.$queryRaw(
    "INSERT INTO `Session` (id, tokenHash, adminId, remember, expiresAt, userAgent, ip) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [randomBytes(16).toString("hex"), digest(token), adminId, options.remember !== false ? 1 : 0, expiresAt, options.request?.headers.get("user-agent")?.slice(0, 500) || null, options.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null],
  );
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: Math.floor((expiresAt.getTime() - Date.now()) / 1000),
  });
}
export function validOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const configured = new URL(process.env.APP_URL || request.url).origin;
  if (origin === configured) return true;
  // Local development commonly switches between these equivalent loopback hosts.
  // Keep this compatibility limited to non-production builds; production remains strict.
  if (process.env.NODE_ENV !== "production") {
    return ["http://localhost:3000", "http://127.0.0.1:3000"].includes(origin);
  }
  return false;
}
export async function rateLimit(key: string, max: number, windowMs: number) {
  const now = new Date();
  const expiresAt = new Date(Date.now() + windowMs);
  await db.$queryRaw("DELETE FROM `RateLimit` WHERE `key` = ? AND expiresAt <= ?", [key, now]);
  await db.$queryRaw(
    "INSERT INTO `RateLimit` (`key`, count, expiresAt) VALUES (?, 1, ?) ON DUPLICATE KEY UPDATE count = count + 1",
    [key, expiresAt],
  );
  const rows = await db.$queryRaw("SELECT count FROM `RateLimit` WHERE `key` = ? LIMIT 1", [key]);
  return Number(rows[0]?.count || 0) <= max;
}
export function requestKey(request: Request) {
  return digest(
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local",
  );
}
