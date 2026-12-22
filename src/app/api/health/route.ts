import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    await db.$queryRaw("SELECT 1");
    return NextResponse.json({
      ok: true,
      database: "mysql",
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { ok: false, database: "mysql", timestamp: new Date().toISOString() },
      { status: 503 },
    );
  }
}
