import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite();
  const base = process.env.APP_URL || "https://example.invalid";
  return [
    "",
    "/works",
    "/about",
    "/contact",
    ...site.projects.map((p) => "/works/" + p.slug),
  ].map((path) => ({
    url: base + path,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
