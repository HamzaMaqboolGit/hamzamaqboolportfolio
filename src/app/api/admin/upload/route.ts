import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getAdmin, validOrigin, rateLimit } from "@/lib/security";
import { db } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!validOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  const admin = await getAdmin();
  if (!admin)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await rateLimit("upload:" + admin.id, 30, 60 * 60 * 1000)))
    return NextResponse.json(
      { error: "Upload limit reached" },
      { status: 429 },
    );
  try {
    if (Number(request.headers.get("content-length") || 0) > 11 * 1024 * 1024)
      throw new Error("File exceeds 10 MB");
    const form = await request.formData();
    const file = form.get("file");
    const supported = ["image/png", "image/jpeg", "image/webp", "image/avif", "video/mp4", "video/webm", "application/pdf", "application/zip", "text/plain"];
    if (!(file instanceof File) || file.size > 25 * 1024 * 1024 || !supported.includes(file.type))
      throw new Error("Choose an image, MP4/WebM video, PDF, ZIP, or text document under 25 MB");
    const bytes = await file.arrayBuffer();
    const isImage = file.type.startsWith("image/");
    const image = isImage ? sharp(Buffer.from(bytes), { limitInputPixels: 40000000 }) : null;
    const metadata = image ? await image.metadata() : { format: undefined, width: undefined, height: undefined };
    if (isImage && !["png", "jpeg", "webp", "avif", "heif"].includes(metadata.format || "")) throw new Error("Unsupported image");
    const output = image ? await image.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer() : Buffer.from(bytes);
    const ext = isImage ? "webp" : file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
    const name = randomUUID() + "." + ext;
    const configuredDirectory = process.env.UPLOAD_DIR || "public/uploads";
    const directory = path.resolve(process.cwd(), configuredDirectory);
    const publicRoot = path.resolve(process.cwd(), "public");
    if (!directory.startsWith(publicRoot + path.sep))
      throw new Error("UPLOAD_DIR must be inside the public directory");
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, name), output, { flag: "wx" });
    const media = await db.media.create({
      data: {
        title: file.name.slice(0, 200),
        url: "/uploads/" + name,
        mimeType: isImage ? "image/webp" : file.type,
        size: output.length,
        kind: isImage ? "image" : file.type.startsWith("video/") ? "video" : file.type === "application/pdf" ? "pdf" : "document",
        tags: [],
        width: metadata.width,
        height: metadata.height,
      },
    });
    return NextResponse.json({ ok: true, media });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 400 },
    );
  }
}
