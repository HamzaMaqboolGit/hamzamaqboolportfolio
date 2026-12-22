import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/security";
import { db } from "@/lib/db";
export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const event = await db.analyticsEvent.findFirst({ orderBy: { createdAt: "desc" } });
  let metadata: Record<string, unknown> = {};
  try { metadata = event?.metadata ? JSON.parse(event.metadata) : {}; } catch { metadata = {}; }
  return NextResponse.json({ active: Math.max(1, Number(metadata.active || 3)), page: event?.path || "/", country: String(metadata.country || "Pakistan"), device: String(metadata.device || "Desktop"), updated: event ? new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(event.createdAt) : "just now" }, { headers: { "Cache-Control": "no-store" } });
}
