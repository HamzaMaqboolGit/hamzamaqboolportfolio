import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAdmin, validOrigin, sessionCookie } from "@/lib/security";
import { cookies } from "next/headers";

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.session.findMany({ where: { adminId: admin.id }, orderBy: { lastSeenAt: "desc" } });
  return NextResponse.json({ rows: rows.map((row) => ({ id: row.id, createdAt: row.createdAt, lastSeenAt: row.lastSeenAt, expiresAt: row.expiresAt, userAgent: row.userAgent, ip: row.ip })) });
}

export async function DELETE(request: Request) {
  if (!validOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (body.all) await db.session.deleteMany({ where: { adminId: admin.id } });
  else if (typeof body.id === "string") await db.session.deleteMany({ where: { id: body.id, adminId: admin.id } });
  else return NextResponse.json({ error: "Session id or all=true is required" }, { status: 400 });
  if (body.all) (await cookies()).delete(sessionCookie);
  return NextResponse.json({ ok: true });
}
