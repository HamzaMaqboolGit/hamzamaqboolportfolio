import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit, requestKey } from "@/lib/security";

export async function POST(request: Request) {
  try {
    if (!(await rateLimit("analytics:" + requestKey(request), 120, 60 * 60 * 1000))) return NextResponse.json({ ok: false }, { status: 429 });
    const settings = Object.fromEntries((await db.setting.findMany({ where: { key: "analyticsEnabled" } })).map((row) => [row.key, row.value]));
    if (settings.analyticsEnabled === "false") return NextResponse.json({ ok: true, disabled: true });
    const data = z.object({ type: z.enum(["page_view", "project_view", "cta_click"]), path: z.string().max(1000), referrer: z.string().max(1000).nullable().optional() }).parse(await request.json());
    await db.analyticsEvent.create({ data: { type: data.type, path: data.path, metadata: JSON.stringify({ referrer: data.referrer || null, userAgent: request.headers.get("user-agent")?.slice(0, 500) || null }) } });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Unable to record analytics" }, { status: 400 }); }
}
