import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdmin, validOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!validOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin || admin.role === "viewer") return NextResponse.json({ error: "Permission denied" }, { status: 403 });
  try {
    const { recipient } = z.object({ recipient: z.email() }).parse(await request.json());
    const rows = await db.setting.findMany({ where: { key: { startsWith: "smtp" } } });
    const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
    if (!settings.smtpHost || !settings.smtpUsername || !settings.smtpPassword) throw new Error("Save SMTP host, username, and password first.");
    const transporter = nodemailer.createTransport({ host: settings.smtpHost, port: Number(settings.smtpPort || 587), secure: settings.smtpEncryption === "ssl", auth: { user: settings.smtpUsername, pass: settings.smtpPassword }, connectionTimeout: Number(settings.smtpTimeout || 10000) });
    await transporter.sendMail({ from: settings.smtpSenderEmail || settings.smtpUsername, to: recipient, replyTo: settings.smtpReplyTo || undefined, subject: "Portfolio Studio SMTP test", text: `SMTP is configured successfully for ${admin.name}.` });
    await db.auditLog.create({ data: { adminId: admin.id, action: "send_test_email", entity: "smtp" } });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to send test email" }, { status: 400 }); }
}
