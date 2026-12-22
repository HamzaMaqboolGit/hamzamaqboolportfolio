import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAdmin, validOrigin } from "@/lib/security";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  return NextResponse.json({ rows: await db.projectRevision.findMany({ where: { projectId: id }, orderBy: { createdAt: "desc" } }) });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!validOrigin(request)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin || admin.role === "viewer") return NextResponse.json({ error: "Permission denied" }, { status: 403 });
  const { id } = await params;
  try {
    const body = z.object({ action: z.enum(["snapshot", "restore"]), revisionId: z.string().optional(), summary: z.string().max(250).optional() }).parse(await request.json());
    if (body.action === "snapshot") {
      const project = await db.project.findUnique({ where: { id } });
      if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
      await db.projectRevision.create({ data: { projectId: id, adminId: admin.id, snapshot: JSON.stringify(project), summary: body.summary || "Saved revision" } });
    } else {
      if (!body.revisionId) throw new Error("Revision is required");
      const revision = await db.projectRevision.findUnique({ where: { id: body.revisionId } });
      if (!revision || revision.projectId !== id) return NextResponse.json({ error: "Revision not found" }, { status: 404 });
      const snapshot = JSON.parse(revision.snapshot) as Record<string, unknown>;
      const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, revisions: _revisions, images: _images, scheduledPublishes: _scheduled, ...data } = snapshot;
      await db.project.update({ where: { id }, data });
      await db.auditLog.create({ data: { adminId: admin.id, action: "restore_revision", entity: "project", entityId: id, metadata: JSON.stringify({ revisionId: revision.id }) } });
    }
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update revision" }, { status: 400 }); }
}
