import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { validOrigin, rateLimit, requestKey } from "@/lib/security";
export async function POST(request: Request) {
  if (!validOrigin(request))
    return NextResponse.json(
      { error: "Invalid request origin" },
      { status: 403 },
    );
  try {
    if (!(await rateLimit("contact:" + requestKey(request), 5, 60 * 60 * 1000)))
      return NextResponse.json(
        { error: "You’ve sent several messages. Please try again in an hour." },
        { status: 429 },
      );
    const body = z
      .object({
        name: z.string().trim().min(2).max(100),
        email: z.email().max(250),
        message: z.string().trim().min(20).max(5000),
        kind: z.enum(["contact", "booking"]),
        website: z.string().max(0).optional(),
      })
      .parse(await request.json());
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const disposable = new Set(["mailinator.com", "10minutemail.com", "guerrillamail.com", "tempmail.com", "yopmail.com"]);
    const domain = body.email.toLowerCase().split("@")[1] || "";
    const suspicious = /crypto|casino|viagra|seo backlinks|investment opportunity/i.test(`${body.name} ${body.message}`);
    const duplicate = await db.inquiry.findFirst({ where: { email: body.email.toLowerCase(), message: body.message, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });
    if (disposable.has(domain) || suspicious || duplicate) {
      const reason = duplicate ? "duplicate submission" : disposable.has(domain) ? "disposable email" : "suspicious keywords";
      await db.spamEvent.create({ data: { email: body.email, ip, reason } });
      await db.notification.create({ data: { title: "Spam submission blocked", message: `${reason} from ${body.email}`, category: "security", severity: "error" } });
      return NextResponse.json({ ok: true });
    }
    await db.inquiry.create({
      data: {
        name: body.name,
        email: body.email,
        message: body.message,
        kind: body.kind,
        ip,
        userAgent: request.headers.get("user-agent")?.slice(0, 500),
      },
    });
    await db.analyticsEvent.create({ data: { type: "inquiry", path: "/contact", metadata: JSON.stringify({ kind: body.kind }) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Please check your details. Your message should be at least 20 characters."
            : "Your message could not be saved. Please email me directly.",
      },
      { status: 400 },
    );
  }
}
