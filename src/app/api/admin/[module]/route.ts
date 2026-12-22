import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin, validOrigin } from "@/lib/security";
import { modules, moduleWhere } from "@/lib/modules";
import { delegate, listModule } from "@/lib/admin-data";
import { db } from "@/lib/db";
import sanitizeHtml from "sanitize-html";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ module: string }> },
) {
  const admin = await getAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { module } = await params;
  if (!modules[module])
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  const rows = await listModule(module);
  // Never send SMTP credentials to a browser. The settings editor receives a
  // masked marker and can replace it, but cannot read the stored secret.
  const safeRows = module === "settings"
    ? rows.map((row) => row.key === "smtpPassword" ? { ...row, value: row.value ? "••••••••" : "" } : row)
    : rows;
  return NextResponse.json(
    { rows: safeRows },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ module: string }> },
) {
  if (!validOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { module } = await params;
  const config = modules[module];
  if (!config)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (admin.role === "viewer")
    return NextResponse.json({ error: "Viewer accounts cannot make changes" }, { status: 403 });
  if (admin.role === "editor" && ["settings", "seo", "profile", "audit"].includes(module))
    return NextResponse.json({ error: "Your role cannot edit this area" }, { status: 403 });
  try {
    const body = z
      .object({
        action: z.enum(["create", "update", "delete", "reorder", "bulk-status"]),
        id: z.string().optional(),
        data: z.unknown().optional(),
        ids: z.array(z.string()).max(500).optional(),
        status: z.string().optional(),
      })
      .parse(await request.json());
    const model = delegate(module);
    if (body.action === "bulk-status") {
      if (!body.ids?.length || !body.status || !config.fields.some((field) => field.key === "status")) throw new Error("This module does not support status updates");
      if (!["draft", "published", "archived", "new", "read"].includes(body.status)) throw new Error("Invalid status");
      await db.$transaction(async (tx: any) => {
        const target = tx[config.model];
        for (const id of body.ids!) {
          const allowed = await target.findMany({ where: { ...moduleWhere(module), id } });
          if (allowed.length) await target.update({ where: { id }, data: { status: body.status } });
        }
        await tx.auditLog.create({ data: { adminId: admin.id, action: "bulk-status", entity: module, metadata: JSON.stringify({ count: body.ids!.length, status: body.status }) } });
      });
      return NextResponse.json({ ok: true });
    }
    if (body.action === "reorder") {
      if (!config.fields.some((f) => f.key === "position") || !body.ids)
        throw new Error("Invalid order");
      const rows = await listModule(module);
      if (
        body.ids.length !== rows.length ||
        new Set(body.ids).size !== rows.length ||
        body.ids.some((id) => !rows.some((row) => row.id === id))
      )
        throw new Error("Invalid order");
      await db.$transaction(async (tx: any) => {
        const target = tx[config.model];
        for (const [position, id] of body.ids!.entries())
          await target.update({ where: { id }, data: { position } });
        await tx.auditLog.create({ data: { adminId: admin.id, action: "reorder", entity: module, metadata: JSON.stringify({ count: body.ids!.length }) } });
      });
      return NextResponse.json({ ok: true });
    }
    // Settings and SEO are key/value collections. The visual editors can add a
    // new key on first save, so treat an update without an id as an upsert by
    // key instead of forcing the user to create a hidden database row first.
    if ((module === "settings" || module === "seo") && body.action === "update" && !body.id) {
      const data = config.schema.parse(body.data) as Record<string, unknown>;
      const existing = (await model.findMany({ where: { key: data.key }, take: 1 }))[0];
      if (existing) await model.update({ where: { id: existing.id }, data });
      else await model.create({ data });
      await db.auditLog.create({ data: { adminId: admin.id, action: "upsert", entity: module, metadata: JSON.stringify({ key: data.key, source: "admin" }) } });
      return NextResponse.json({ ok: true });
    }
    if (body.action !== "create") {
      if (!body.id) throw new Error("Missing record");
      const row = await model.findUnique({ where: { id: body.id } });
      const allowed = (
        await model.findMany({ where: { ...moduleWhere(module), id: body.id } })
      ).length;
      if (!row || !allowed)
        return NextResponse.json(
          { error: "Record not found" },
          { status: 404 },
        );
      if (config.fixed && body.action === "delete")
        throw new Error("This required content cannot be deleted");
      if (
        config.fixed &&
        (body.data as Record<string, unknown>)?.key !== row.key
      )
        throw new Error("Content keys cannot change");
    }
    if (body.action === "delete") {
      await model.delete({ where: { id: body.id } });
    } else {
      if (config.readOnly && !["contacts", "bookings"].includes(module))
        throw new Error("Use the media uploader");
      if (config.readOnly && body.action === "create")
        throw new Error("Cannot create here");
      if (config.fixed && body.action === "create")
        throw new Error("Edit existing content");
      const data = config.schema.parse(body.data) as Record<string, unknown>;
      for (const key of ["body", "description", "quote", "answer", "results", "metadata"]) {
        if (typeof data[key] === "string") data[key] = sanitizeHtml(data[key] as string, { allowedTags: ["p", "h2", "h3", "strong", "em", "u", "ul", "ol", "li", "blockquote", "pre", "code", "a", "img", "br"], allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "title"] }, allowedSchemes: ["https", "http", "mailto"] });
      }
      if (body.action === "create") await model.create({ data });
      else {
        if (module === "projects" && body.id) {
          const current = await db.project.findUnique({ where: { id: body.id } });
          if (current) await db.projectRevision.create({ data: { projectId: body.id, adminId: admin.id, snapshot: JSON.stringify(current), summary: "Before update" } });
        }
        await model.update({ where: { id: body.id }, data });
      }
    }
    await db.auditLog.create({ data: { adminId: admin.id, action: body.action, entity: module, entityId: body.id, metadata: JSON.stringify({ source: "admin" }) } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const code = (error as { code?: string }).code;
    return NextResponse.json(
      {
        error:
          error instanceof z.ZodError
            ? error.issues
                .map((i) => `${i.path.join(".")}: ${i.message}`)
                .join("; ")
            : code === "P2002"
              ? "That slug or key is already used."
              : code === "P2003"
                ? "The selected category is no longer available."
                : error instanceof Error && !code
                  ? error.message
                  : "Unable to save this record.",
      },
      { status: 400 },
    );
  }
}
