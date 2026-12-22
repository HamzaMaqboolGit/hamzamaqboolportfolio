import { getSite } from "@/lib/content";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/site";
import { SmoothScroll, PageTransition } from "@/components/motion";
import { ThemeProvider } from "@/components/theme-provider";
import { AnalyticsTracker } from "@/components/analytics-tracker";
export const dynamic = "force-dynamic";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSite();
  return (
    <ThemeProvider settings={site.settings}><>
      <AnalyticsTracker enabled={site.settings.analyticsEnabled !== "false"} />
      {site.settings.favicon ? <link rel="icon" href={site.settings.favicon} /> : null}
      {site.settings.maintenanceMode === "true" ? <main className="maintenance-screen"><p className="eyebrow">PORTFOLIO STUDIO</p><h1>{site.settings.maintenanceMessage || "We will be back shortly."}</h1><a className="button" href={`mailto:${site.settings.email || ""}`}>Contact studio</a></main> : <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation name={site.settings.name} logo={site.settings.siteLogo} />
      <SmoothScroll />
      <PageTransition>{children}</PageTransition>
      <Footer site={site} />
      </>}
    </></ThemeProvider>
  );
}
