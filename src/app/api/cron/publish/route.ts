import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

/** Run from a platform cron every few minutes to apply scheduled project states. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const now = new Date();
  const schedules = await db.scheduledPublish.findMany({
    where: { status: "scheduled", publishAt: { lte: now } },
  });
  let published = 0;
  for (const schedule of schedules) {
    await db.$transaction(async (tx: any) => {
      await tx.project.update({ where: { id: schedule.projectId }, data: { status: "published" } });
      await tx.scheduledPublish.update({ where: { id: schedule.id }, data: { status: "published" } });
    });
    published++;
  }
  const expired = await db.scheduledPublish.findMany({
    where: { status: "published", unpublishAt: { lte: now, not: null } },
  });
  let unpublished = 0;
  for (const schedule of expired) {
    await db.$transaction(async (tx: any) => {
      await tx.project.update({ where: { id: schedule.projectId }, data: { status: "draft" } });
      await tx.scheduledPublish.update({ where: { id: schedule.id }, data: { status: "expired" } });
    });
    unpublished++;
  }
  return NextResponse.json({ ok: true, published, unpublished });
}
