import { NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  createSession,
  rateLimit,
  requestKey,
  validOrigin,
  sessionCookie,
  digest,
  getAdmin,
} from "@/lib/security";
import { cookies } from "next/headers";
export async function POST(request: Request) {
  if (!validOrigin(request))
    return NextResponse.json(
      { error: "Invalid request origin" },
      { status: 403 },
    );
  try {
    if (!(await rateLimit("login:" + requestKey(request), 8, 15 * 60 * 1000)))
      return NextResponse.json(
        { error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 },
      );
    const data = z
      .object({ email: z.email(), password: z.string().min(1).max(200), remember: z.boolean().optional().default(true) })
      .parse(await request.json());
    const admin = await db.admin.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    const valid = await compare(
      data.password,
      admin?.passwordHash ||
        "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxjTN0Gbx/D0DE/YT9AU1bfc6mi",
    );
    if (!admin || !valid)
      return NextResponse.json(
        { error: "Email or password is incorrect." },
        { status: 401 },
      );
    await createSession(admin.id, { remember: data.remember, request });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        error: "Unable to sign in. Check your details and database connection.",
      },
      { status: 400 },
    );
  }
}
export async function DELETE(request: Request) {
  if (!validOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token)
    await db.session.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(sessionCookie);
  return NextResponse.json({ ok: true });
}
export async function PATCH(request: Request) {
  if (!validOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await rateLimit("profile:" + admin.id, 6, 15 * 60 * 1000)))
    return NextResponse.json({ error: "Try again later" }, { status: 429 });
  try {
    const data = z
      .object({
        name: z.string().trim().min(1).max(100),
        email: z.email(),
        currentPassword: z.string().max(200),
        newPassword: z.string().min(14).max(200).optional().or(z.literal("")),
      })
      .parse(await request.json());
    if (!(await compare(data.currentPassword, admin.passwordHash)))
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 },
      );
    await db.admin.update({
      where: { id: admin.id },
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        ...(data.newPassword
          ? { passwordHash: await hash(data.newPassword, 12) }
          : {}),
      },
    });
    if (data.newPassword) {
      await db.session.deleteMany({ where: { adminId: admin.id } });
      await createSession(admin.id);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Use a name and a password of at least 14 characters." },
      { status: 400 },
    );
  }
}
