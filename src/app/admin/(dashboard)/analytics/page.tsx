import Link from "next/link";
import { ArrowUpRight, MonitorSmartphone, MousePointerClick, Users, Zap } from "lucide-react";
import { db } from "@/lib/db";
import { AnalyticsLive } from "@/components/analytics-live";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [events, projects, inquiries] = await Promise.all([
    db.analyticsEvent.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    db.project.findMany({ orderBy: { updatedAt: "desc" }, take: 5 }),
    db.inquiry.count(),
  ]);
  const analyticsRows = events as unknown as AnalyticsRow[];
  const pageViewEvents = analyticsRows.filter((event) => event.type === "page_view");
  const views = pageViewEvents.length;
  const projectViewEvents = analyticsRows.filter((event) => event.type === "project_view");
  const projectViews = projectViewEvents.length;
  const series = buildDailySeries(pageViewEvents, 24);
  const countries = aggregateMetadata(pageViewEvents, "country");
  const browsers = aggregateMetadata(pageViewEvents, "browser");
  const deviceBreakdown = aggregateMetadata(pageViewEvents, "device");
  const conversion = views ? Math.round((inquiries / views) * 1000) / 10 : 0;
  return <div className="analytics-page">
    <header className="analytics-hero"><div><p className="admin-kicker">INSIGHTS / PERFORMANCE</p><h1>Analytics that stay clear.</h1><p>Understand what is resonating with your audience, without the noise.</p></div><div className="analytics-actions"><div className="analytics-range" role="group" aria-label="Analytics date range"><button className="active">30 days</button><button>7 days</button><button>90 days</button><button>Custom</button></div><Link className="studio-ghost-button" href="/admin">Overview <ArrowUpRight size={14} /></Link></div></header>
    <AnalyticsLive />
    <section className="analytics-metrics"><AnalyticsMetric icon={<Users size={17} />} label="Page views" value={views.toLocaleString()} change="Database total" /><AnalyticsMetric icon={<MousePointerClick size={17} />} label="Project views" value={projectViews.toLocaleString()} change="Database total" /><AnalyticsMetric icon={<Zap size={17} />} label="CTA conversion" value={`${conversion}%`} change="Based on submissions" /><AnalyticsMetric icon={<MonitorSmartphone size={17} />} label="Contact submissions" value={inquiries.toLocaleString()} change="Database total" /></section>
    <section className="analytics-grid analytics-grid-wide"><article className="analytics-card analytics-chart-card"><ChartHeading eyebrow="Traffic" title="Views over time" detail="Recorded page views from MySQL" legend /><div className="analytics-chart-frame"><div className="chart-grid-lines"><i /><i /><i /><i /></div><div className="analytics-line-chart">{series.map((height, index) => <span key={index} style={{ height: `${height ? Math.max(4, (height / Math.max(...series, 1)) * 100) : 2}%` }} />)}</div></div><div className="chart-axis"><span>24 intervals</span><span>Recorded events</span></div>{!views && <p className="analytics-empty">No page views recorded yet.</p>}</article><article className="analytics-card analytics-donut-card"><ChartHeading eyebrow="Audience" title="Devices" detail="Device data captured with events" />{deviceBreakdown.length ? <><div className="donut-chart"><div><strong>{deviceBreakdown[0][1]}%</strong><small>{deviceBreakdown[0][0]}</small></div></div><div className="device-legend">{deviceBreakdown.map(([name, value]) => <span key={name}><i className={name.toLowerCase()} /> {name} <b>{value}%</b></span>)}</div></> : <p className="analytics-empty">Device data will appear as visitors are recorded.</p>}</article></section>
    <section className="analytics-grid analytics-grid-three"><AnalyticsBreakdown title="Visitors by country" detail="Country metadata from recorded events" rows={countries} /><AnalyticsBreakdown title="Browsers" detail="Browser metadata from recorded events" rows={browsers} gold /><article className="analytics-card"><ChartHeading eyebrow="Actions" title="CTA conversion" detail="From visit to conversation" /><div className="funnel"><div style={{ width: "100%" }}>Visitors <b>{views.toLocaleString()}</b></div><div style={{ width: views ? "76%" : "0%" }}>Project views <b>{projectViews.toLocaleString()}</b></div><div style={{ width: views ? `${Math.min(100, conversion * 10)}%` : "0%" }}>Contacted <b>{inquiries.toLocaleString()}</b></div></div></article></section>
    <section className="analytics-grid analytics-lower"><article className="analytics-card"><ChartHeading eyebrow="Content" title="Top projects" detail="Projects with recorded views" /><div className="analytics-list">{projects.length ? projects.map((project, index) => <div className="rank-row" key={project.id}><span>{String(index + 1).padStart(2, "0")}</span><strong>{project.title}</strong><div><i style={{ width: `${Math.max(4, 92 - index * 13)}%` }} /></div><b>{projectViewEvents.filter((event) => event.projectId === project.id).length.toLocaleString()}</b></div>) : <p className="analytics-empty">No projects available yet.</p>}</div><Link className="analytics-inline-link" href="/admin/projects">Open projects <ArrowUpRight size={14} /></Link></article><article className="analytics-card"><ChartHeading eyebrow="Acquisition" title="Top pages & sources" detail="Paths and referrers from recorded events" />{aggregatePaths(pageViewEvents).length ? aggregatePaths(pageViewEvents).map(([path, value]) => <div className="source-row" key={path}><span title={path}>{path}</span><strong>{value}%</strong><i><b style={{ width: `${value}%` }} /></i></div>) : <p className="analytics-empty">No acquisition data recorded yet.</p>}<p className="analytics-footnote">{inquiries} contact submissions tracked in MySQL.</p></article></section>
  </div>;
}

type AnalyticsRow = { type?: string; createdAt?: Date | string; metadata?: string | null; path?: string | null; projectId?: string | null };

function buildDailySeries(events: AnalyticsRow[], size: number) {
  const buckets = Array.from({ length: size }, () => 0);
  const now = Date.now();
  for (const event of events) {
    const age = Math.floor((now - new Date(event.createdAt ?? now).getTime()) / 86400000);
    if (age >= 0 && age < size) buckets[size - age - 1] += 1;
  }
  return buckets;
}

function parseMetadata(event: AnalyticsRow) {
  try { return event.metadata ? JSON.parse(event.metadata) as Record<string, unknown> : {}; } catch { return {}; }
}

function aggregateMetadata(events: AnalyticsRow[], key: string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const event of events) { const value = parseMetadata(event)[key]; if (typeof value === "string" && value) counts.set(value, (counts.get(value) ?? 0) + 1); }
  const total = events.length || 1;
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => [name, Math.round((count / total) * 100)] as [string, number]);
}

function aggregatePaths(events: AnalyticsRow[]): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const event of events) if (event.path) counts.set(event.path, (counts.get(event.path) ?? 0) + 1);
  const total = events.length || 1;
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([path, count]) => [path, Math.round((count / total) * 100)] as [string, number]);
}

function AnalyticsBreakdown({ title, detail, rows, gold = false }: { title: string; detail: string; rows: Array<[string, number]>; gold?: boolean }) {
  return <article className="analytics-card"><ChartHeading eyebrow={gold ? "Technology" : "Reach"} title={title} detail={detail} />{rows.length ? rows.map(([name, value]) => <div className="analytics-bar-row" key={name}><div><strong>{name}</strong><span>{value}%</span></div><i><b className={gold ? "gold" : undefined} style={{ width: `${value}%` }} /></i></div>) : <p className="analytics-empty">No data recorded yet.</p>}</article>;
}

function ChartHeading({ eyebrow, title, detail, legend = false }: { eyebrow: string; title: string; detail: string; legend?: boolean }) { return <div className="analytics-card-head"><div><p className="card-kicker">{eyebrow}</p><h2>{title}</h2><p>{detail}</p></div>{legend && <span className="chart-legend"><i /> Views <i className="impressions" /> Impressions</span>}</div>; }
function AnalyticsMetric({ icon, label, value, change }: { icon: React.ReactNode; label: string; value: string; change: string }) { return <article className="analytics-metric"><span>{icon}</span><small>{label}</small><strong>{value}</strong><b>{change}</b></article>; }
