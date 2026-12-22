import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/security";
import { Login } from "@/components/login";
import { db } from "@/lib/db";
import { ThemeProvider } from "@/components/theme-provider";
export const dynamic = "force-dynamic";
export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const rows = await db.setting.findMany();
  const settings = Object.fromEntries(rows.map((row) => [row.key, row.key === "smtpPassword" ? "••••••••" : row.value]));
  return (
    <ThemeProvider settings={settings}><main className="admin-login">
      <div className="login-card">
        <span className="brand-symbol">h.</span>
        <p className="admin-kicker">PORTFOLIO STUDIO</p>
        <h1>A space for your ideas.</h1>
        <p>Sign in to manage your portfolio.</p>
        <Login />
        <Link className="back-to-site" href="/">
          Back to website
        </Link>
      </div>
    </main></ThemeProvider>
  );
}
