import { NextResponse } from "next/server";
import { z } from "zod";
import nodemailer from "nodemailer";
import sanitizeHtml from "sanitize-html";
import path from "node:path";
import { existsSync } from "node:fs";
import { db } from "@/lib/db";
import { getAdmin, validOrigin } from "@/lib/security";

const payloadSchema = z.object({
  inquiryId: z.string().min(1),
  toEmail: z.email(),
  cc: z.string().max(1000).optional().default(""),
  bcc: z.string().max(1000).optional().default(""),
  subject: z.string().trim().min(1).max(500),
  htmlBody: z.string().min(1).max(100000),
  textBody: z.string().max(100000).optional().default(""),
  attachments: z.array(z.string().max(1000)).max(10).optional().default([]),
  send: z.boolean().optional().default(false),
});

function textFromHtml(value: string) {
  return value.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
}

function attachmentPaths(values: string[]) {
  return values.flatMap((value) => {
    if (!/^\/(uploads|media)\/[a-zA-Z0-9._/-]+$/.test(value)) return [];
    const filePath = path.join(process.cwd(), "public", value);
    return existsSync(filePath) ? [{ path: filePath }] : [];
  });
}

export async function GET(request: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const inquiryId = new URL(request.url).searchParams.get("inquiryId");
  if (!inquiryId) return NextResponse.json({ error: "inquiryId is required" }, { status: 400 });
  return NextResponse.json({ rows: await db.contactReply.findMany({ where: { inquiryId }, orderBy: { createdAt: "asc" } }) });
}

export async function POST(request: Request) {
  if (!validOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin || admin.role === "viewer") return NextResponse.json({ error: "Permission denied" }, { status: 403 });
  let data: z.infer<typeof payloadSchema>;
  try { data = payloadSchema.parse(await request.json()); } catch (error) { return NextResponse.json({ error: error instanceof z.ZodError ? error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ") : "Invalid reply" }, { status: 400 }); }
  const inquiry = await db.inquiry.findUnique({ where: { id: data.inquiryId } });
  if (!inquiry) return NextResponse.json({ error: "Contact submission not found" }, { status: 404 });
  const htmlBody = sanitizeHtml(data.htmlBody, { allowedTags: ["p", "br", "strong", "em", "u", "a", "ul", "ol", "li", "blockquote"], allowedAttributes: { a: ["href", "target", "rel"] }, allowedSchemes: ["https", "http", "mailto"] });
  const textBody = data.textBody || textFromHtml(htmlBody);
  const attachments = attachmentPaths(data.attachments);
  const reply = await db.contactReply.create({ data: { inquiryId: data.inquiryId, adminId: admin.id, toEmail: data.toEmail, cc: data.cc || null, bcc: data.bcc || null, subject: data.subject, htmlBody, textBody, attachments: JSON.stringify(data.attachments), status: data.send ? "sending" : "draft" } });
  if (!data.send) return NextResponse.json({ ok: true, reply });
  try {
    const rows = await db.setting.findMany({ where: { key: { startsWith: "smtp" } } });
    const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
    if (!settings.smtpHost || !settings.smtpUsername || !settings.smtpPassword) throw new Error("Save SMTP host, username, and password first.");
    const transporter = nodemailer.createTransport({ host: settings.smtpHost, port: Number(settings.smtpPort || 587), secure: settings.smtpEncryption === "ssl", auth: { user: settings.smtpUsername, pass: settings.smtpPassword }, connectionTimeout: Number(settings.smtpTimeout || 10000) });
    const sent = await transporter.sendMail({ from: settings.smtpSenderEmail || settings.smtpUsername, to: data.toEmail, cc: data.cc || undefined, bcc: data.bcc || undefined, replyTo: settings.smtpReplyTo || undefined, subject: data.subject, html: htmlBody, text: textBody, attachments });
    await db.contactReply.update({ where: { id: reply?.id }, data: { status: "sent", sentAt: new Date(), error: null } });
    await db.inquiry.update({ where: { id: inquiry.id }, data: { status: "replied" } });
    await db.emailDeliveryLog.create({ data: { replyId: reply?.id, recipient: data.toEmail, status: "sent", providerMessageId: sent.messageId } });
    await db.auditLog.create({ data: { adminId: admin.id, action: "send_contact_reply", entity: "inquiry", entityId: inquiry.id, metadata: JSON.stringify({ replyId: reply?.id }) } });
    return NextResponse.json({ ok: true, reply: { ...reply, status: "sent" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Email delivery failed";
    await db.contactReply.update({ where: { id: reply?.id }, data: { status: "failed", error: message } });
    await db.emailDeliveryLog.create({ data: { replyId: reply?.id, recipient: data.toEmail, status: "failed", error: message } });
    return NextResponse.json({ error: message, replyId: reply?.id }, { status: 400 });
  }
}
