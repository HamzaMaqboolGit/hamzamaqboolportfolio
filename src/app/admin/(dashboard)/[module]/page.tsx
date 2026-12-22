import { notFound } from "next/navigation";
import { modules } from "@/lib/modules";
import { listModule } from "@/lib/admin-data";
import { db } from "@/lib/db";
import { ContentManager } from "@/components/content-manager";
import { SettingsCenter } from "@/components/settings-center";
import { SeoCenter } from "@/components/seo-center";
export default async function ModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const config = modules[module];
  if (!config) notFound();
  const [rows, media, categories] = await Promise.all([
    listModule(module),
    db.media.findMany({ orderBy: { createdAt: "desc" } }),
    db.category.findMany(),
  ]);
  const serializedRows = JSON.parse(JSON.stringify(module === "settings"
    ? rows.map((row) => row.key === "smtpPassword" ? { ...row, value: row.value ? "••••••••" : "" } : row)
    : rows));
  if (module === "settings") {
    return <SettingsCenter initialRows={serializedRows} />;
  }
  if (module === "seo") {
    return <SeoCenter initialRows={serializedRows} />;
  }
  return (
    <ContentManager
      moduleKey={module}
      config={{
        label: config.label,
        singular: config.singular,
        fields: config.fields,
        readOnly: config.readOnly,
        fixed: config.fixed,
      }}
      initialRows={serializedRows}
      media={media.map((m) => ({ url: m.url, title: m.title, kind: m.kind }))}
      categories={categories.map((c) => ({ id: c.id, title: c.title }))}
    />
  );
}
