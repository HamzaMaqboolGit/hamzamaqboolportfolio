import { db } from "./db";
import { existsSync } from "node:fs";
import path from "node:path";

function resolveAsset(value: string | null | undefined) {
  if (!value || !value.startsWith("/")) return value || undefined;
  const localPath = path.join(process.cwd(), "public", value.split("?")[0]);
  return existsSync(localPath) ? value : "/media/portrait.webp";
}
export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}
export type SiteContent = { id: string; key: string; title: string; body: string; image?: string; page?: string; slot?: string; type?: string; visible?: boolean; position?: number; animation?: string };
export type SiteProject = { id: string; title: string; slug: string; description: string; image: string; gallery: string[]; stack: string[]; results: string; liveUrl?: string | null; featured: boolean; isConcept: boolean; status: string; position: number; category?: { title: string } | null };
export type SiteService = { id: string; title: string; description: string; image: string; tags: string[]; status: string; position: number };
export type SiteFaq = { id: string; question: string; answer: string; status: string; position: number };
export type SiteData = {
  settings: Record<string, string>;
  content: SiteContent[];
  categories: Array<Record<string, any>>;
  projects: SiteProject[];
  services: SiteService[];
  testimonials: Array<Record<string, any>>;
  achievements: Array<Record<string, any>>;
  statistics: Array<Record<string, any>>;
  workflow: Array<Record<string, any>>;
  faqs: SiteFaq[];
  socials: Array<Record<string, any>>;
  preview: boolean;
};
export async function getSite(): Promise<SiteData> {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is required to render public content");
  const [
    settings,
    content,
    categories,
    projects,
    services,
    testimonials,
    achievements,
    statistics,
    workflow,
    faqs,
    socials,
  ] = await Promise.all([
    db.setting.findMany(),
    db.content.findMany(),
    db.category.findMany(),
    db.project.findMany({
      where: { status: "published" },
      orderBy: { position: "asc" },
      include: { category: true },
    }),
    db.service.findMany({
      where: { status: "published" },
      orderBy: { position: "asc" },
    }),
    db.testimonial.findMany({
      where: { status: "published" },
      orderBy: { position: "asc" },
    }),
    db.achievement.findMany({ orderBy: { position: "asc" } }),
    db.statistic.findMany({ orderBy: { position: "asc" } }),
    db.workflowStep.findMany({ orderBy: { position: "asc" } }),
    db.faq.findMany({
      where: { status: "published" },
      orderBy: { position: "asc" },
    }),
    db.socialLink.findMany({ orderBy: { position: "asc" } }),
  ]);
  return {
    settings: Object.fromEntries(
      settings.map((s) => [s.key, s.value]),
    ),
    content: content.map((item) => ({ ...item, image: resolveAsset(item.image) })) as SiteContent[],
    categories,
    projects: projects.map((project) => ({
      ...project,
      gallery: asStringArray(project.gallery),
      stack: asStringArray(project.stack),
      image: resolveAsset(project.image) || "/media/portrait.webp",
    })) as SiteProject[],
    services: services.map((service) => ({
      ...service,
      tags: asStringArray(service.tags),
      image: resolveAsset(service.image) || "/media/portrait.webp",
    })) as SiteService[],
    testimonials,
    achievements,
    statistics,
    workflow,
    faqs: faqs as SiteFaq[],
    socials,
    preview: false,
  };
}
