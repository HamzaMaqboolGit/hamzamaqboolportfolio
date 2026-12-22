import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/security";
import { AdminShell } from "@/components/admin-shell";
import { db } from "@/lib/db";
import { ThemeProvider } from "@/components/theme-provider";
export const dynamic = "force-dynamic";
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  const settingsRows = await db.setting.findMany();
  const settings = Object.fromEntries(settingsRows.map((row) => [row.key, row.key === "smtpPassword" ? "••••••••" : row.value]));
  return <ThemeProvider settings={settings}><AdminShell name={admin.name}>{children}</AdminShell></ThemeProvider>;
}
