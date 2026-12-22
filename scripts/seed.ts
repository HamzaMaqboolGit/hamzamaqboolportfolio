import { readFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import { hash } from "bcryptjs";
import { seedContent } from "../src/lib/seed-content";
import { mysqlConfig } from "../src/lib/mysql-config";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const connection = await mysql.createConnection(mysqlConfig({ multipleStatements: true }));
  try {
  await connection.query(await readFile(path.join(process.cwd(), "sql/seed.sql"), "utf8"));
  const upsert = async (table: string, uniqueColumn: string, row: Record<string, unknown>) => {
    const entries = Object.entries(row).filter(([, value]) => value !== undefined);
    const columns = entries.map(([key]) => `\`${key}\``).join(",");
    const values = entries.map(([, value]) => Array.isArray(value) ? JSON.stringify(value) : value);
    const updates = entries.filter(([key]) => key !== uniqueColumn).map(([key]) => `\`${key}\`=VALUES(\`${key}\`)`).join(",");
    await connection.execute(`INSERT INTO \`${table}\` (${columns}) VALUES (${entries.map(() => "?").join(",")}) ON DUPLICATE KEY UPDATE ${updates || `\`${uniqueColumn}\`=VALUES(\`${uniqueColumn}\`)`}`, values as any[]);
  };
  for (const [key, value] of Object.entries(seedContent.settings)) {
    // Never overwrite a previously configured SMTP secret during a routine seed.
    if (key === "smtpPassword") {
      const [secretRows] = await connection.query<any[]>("SELECT id FROM `Setting` WHERE `key` = ? LIMIT 1", [key]);
      if (secretRows.length) continue;
    }
    await upsert("Setting", "key", { id: `setting_${key}`, key, value });
  }
  for (const entry of seedContent.content) await upsert("Content", "key", { id: `content_${entry.key}`, ...entry });
  for (const entry of seedContent.categories) await upsert("Category", "slug", { id: `category_${entry.slug}`, ...entry });
  const [categoryRows] = await connection.query<any[]>("SELECT id FROM `Category` WHERE slug = ? LIMIT 1", ["web-design"]);
  for (const entry of seedContent.projects) await upsert("Project", "slug", { id: `project_${entry.slug}`, ...entry, categoryId: categoryRows[0]?.id || null });
  for (const entry of seedContent.services) await upsert("Service", "title", { id: `service_${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry });
  for (const entry of seedContent.experience) await upsert("Experience", "company", { id: `experience_${entry.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry, startDate: new Date(entry.startDate) });
  for (const entry of seedContent.skills) await upsert("Skill", "title", { id: `skill_${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry });
  for (const entry of seedContent.testimonials) await upsert("Testimonial", "name", { id: `testimonial_${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry });
  for (const entry of seedContent.achievements) await upsert("Achievement", "title", { id: `achievement_${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry });
  for (const entry of seedContent.statistics) await upsert("Statistic", "title", { id: `statistic_${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry });
  for (const entry of seedContent.workflow) await upsert("WorkflowStep", "title", { id: `workflow_${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, ...entry });
  for (const entry of seedContent.faqs) await upsert("Faq", "question", { id: `faq_${entry.question.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50)}`, ...entry });
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running db:seed");
  if (adminPassword.length < 14) throw new Error("ADMIN_PASSWORD must have at least 14 characters");
  const [existing] = await connection.query<any[]>("SELECT id FROM `Admin` WHERE email = ?", [adminEmail]);
  const adminId = existing[0]?.id || `admin_${Date.now()}`;
  if (existing.length) await connection.execute("UPDATE `Admin` SET name = ?, role = ? WHERE id = ?", ["Administrator", "owner", adminId]);
  else await connection.execute("INSERT INTO `Admin` (id,name,email,passwordHash,role) VALUES (?,?,?,?,?)", [adminId, "Administrator", adminEmail, await hash(adminPassword, 12), "owner"]);
  await connection.execute("INSERT INTO `AdminPreference` (id,adminId) VALUES (?,?) ON DUPLICATE KEY UPDATE adminId=VALUES(adminId)", [`pref_${adminId}`, adminId]);
  console.log(`Seeded MySQL administrator ${adminEmail}`);
  } finally { await connection.end(); }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
