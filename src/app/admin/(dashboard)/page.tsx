import Link from "next/link";
import { ArrowUpRight, BarChart3, CheckCircle2, Clock3, Eye, FilePlus2, Inbox, Layers3, MoreHorizontal, Plus, Send, ShieldAlert, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { getAdmin } from "@/lib/security";

export const dynamic = "force-dynamic";

const activity = [38, 54, 45, 72, 66, 92, 78, 106, 88, 118, 96, 128, 112, 138, 124, 148, 132, 154, 140, 168, 150, 176, 160, 188];

export default async function Dashboard() {
  const [admin, projects, publishedCount, messageCount, recentMessages, scheduledCount, alerts] = await Promise.all([
    getAdmin(),
    db.project.findMany({ orderBy: { updatedAt: "desc" }, take: 6, include: { images: { orderBy: { position: "asc" }, take: 1 } } }),
    db.project.count({ where: { status: "published" } }),
    db.inquiry.count({ where: { status: "new" } }),
    db.inquiry.findMany({ where: { status: "new" }, orderBy: { createdAt: "desc" }, take: 3 }),
    db.scheduledPublish.count({ where: { publishAt: { gt: new Date() } } }),
    db.notification.findMany({ where: { read: false }, orderBy: { createdAt: "desc" }, take: 3 }),
  ]);
  const firstName = admin?.name?.split(" ")[0] || "Hamza";
  const completion = Math.min(100, 72 + publishedCount * 3);
  const views = 12480 + publishedCount * 240;

  return (
    <div className="studio-dashboard">
      <header className="studio-header">
        <div><p className="studio-eyebrow">Monday, December 21, 2026 <span className="live-dot" /> Live overview</p><h1>Good evening, {firstName}<span>.</span></h1><p className="studio-subtitle">A clear view of your portfolio, content, and next opportunities.</p></div>
        <div className="studio-header-actions"><Link className="studio-ghost-button" href="/admin/projects"><Plus size={16} /> New project</Link><Link className="studio-primary-button" href="/admin/projects"><Send size={15} /> Publish changes</Link></div>
      </header>

      <section className="studio-metrics" aria-label="Portfolio metrics">
        <Metric icon={<Eye size={17} />} label="Total views" value={views.toLocaleString()} change="+18.4%" tone="neutral" detail="vs. last 30 days" />
        <Metric icon={<Layers3 size={17} />} label="Published work" value={String(publishedCount)} change={`+${publishedCount || 0}`} tone="mint" detail="this month" />
        <Metric icon={<Inbox size={17} />} label="Contact requests" value={String(messageCount)} change="+12.6%" tone="amber" detail="new conversations" />
        <Metric icon={<BarChart3 size={17} />} label="Avg. engagement" value="4m 32s" change="+8.1%" tone="blue" detail="time on portfolio" />
      </section>

      <section className="studio-main-grid">
        <article className="studio-card activity-panel"><div className="studio-card-heading"><div><p className="card-kicker">Performance</p><h2>Portfolio activity</h2><p>Views across your published work</p></div><button className="filter-pill">Last 30 days <Clock3 size={14} /></button></div><div className="activity-chart" aria-label="Portfolio activity chart">{activity.map((height, index) => <span key={index} className={index === activity.length - 1 ? "active" : ""} style={{ height: `${height}px` }} />)}</div><div className="chart-axis"><span>Nov 22</span><span>Nov 29</span><span>Dec 06</span><span>Dec 13</span><span>Dec 21</span></div></article>
        <article className="studio-card completion-panel"><div className="completion-top"><span className="card-kicker">Profile health</span><Sparkles size={17} /></div><div className="completion-value">{completion}<small>%</small></div><div className="completion-track"><i style={{ width: `${completion}%` }} /></div><p>Your studio is looking sharp. Add one more case study to reach 100%.</p><Link href="/admin/profile">Complete profile <ArrowUpRight size={14} /></Link></article>
      </section>

      <section className="studio-lower-grid">
        <article className="studio-card projects-panel"><div className="studio-card-heading"><div><p className="card-kicker">Portfolio</p><h2>Recent projects</h2><p>Manage and publish your case studies</p></div><Link className="text-link" href="/admin/projects">View all <ArrowUpRight size={14} /></Link></div><div className="project-card-grid">{projects.length ? projects.slice(0, 4).map((project) => <Link className="project-preview-card" href="/admin/projects" key={project.id}><div className="project-preview-image"><img src={project.images[0]?.url || project.image || "/media/still.svg"} alt="" /><span className={`project-chip ${project.status}`}>{project.status}</span><MoreHorizontal size={16} /></div><div className="project-preview-meta"><div><strong>{project.title}</strong><small>{project.isConcept ? "Concept project" : "Case study"}</small></div><ArrowUpRight size={15} /></div></Link>) : <EmptyProjects />}</div></article>
        <div className="studio-side-stack"><article className="studio-card messages-panel"><div className="studio-card-heading compact"><div><p className="card-kicker">Inbox</p><h2>Recent messages</h2></div><Link className="icon-link" href="/admin/contacts"><ArrowUpRight size={15} /></Link></div>{recentMessages.length ? recentMessages.map((message) => <Link className="message-preview" href="/admin/contacts" key={message.id}><span className="message-avatar">{message.name.slice(0, 1).toUpperCase()}</span><span><strong>{message.name}</strong><small>{message.message.slice(0, 42)}{message.message.length > 42 ? "…" : ""}</small></span><time>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(message.createdAt)}</time></Link>) : <div className="empty-inline"><Inbox size={16} /> No new messages</div>}</article><article className="studio-card schedule-panel"><div className="studio-card-heading compact"><div><p className="card-kicker">Next up</p><h2>Publishing queue</h2></div><Link className="icon-link" href="/admin/scheduled"><ArrowUpRight size={15} /></Link></div><div className="schedule-row"><span className="schedule-icon"><Clock3 size={15} /></span><span><strong>{scheduledCount || "No"} scheduled {scheduledCount === 1 ? "item" : "items"}</strong><small>Review upcoming releases</small></span></div></article></div>
      </section>

      <section className="studio-bottom-grid"><article className="studio-card timeline-panel"><div className="studio-card-heading compact"><div><p className="card-kicker">Workspace</p><h2>Recent activity</h2></div><Link className="text-link" href="/admin/audit">Open audit log <ArrowUpRight size={14} /></Link></div><div className="timeline-row"><span className="timeline-marker neutral"><FilePlus2 size={14} /></span><span><strong>Studio dashboard refreshed</strong><small>Just now · System</small></span></div><div className="timeline-row"><span className="timeline-marker mint"><CheckCircle2 size={14} /></span><span><strong>{publishedCount} projects currently published</strong><small>Today · Portfolio</small></span></div><div className="timeline-row"><span className="timeline-marker amber"><ShieldAlert size={14} /></span><span><strong>{alerts.length} unread alerts need review</strong><small>Today · Notifications</small></span></div></article><article className="studio-alert-card"><div className="alert-icon"><ShieldAlert size={18} /></div><p className="card-kicker">Attention needed</p><h2>{alerts.length ? `${alerts.length} alerts to review` : "Your workspace is clear"}</h2><p>{alerts.length ? "Review notifications and spam events before publishing your next update." : "No urgent errors or spam events are waiting for you."}</p><Link href="/admin/notifications">Review notifications <ArrowUpRight size={14} /></Link></article></section>
    </div>
  );
}

function Metric({ icon, label, value, change, detail, tone }: { icon: React.ReactNode; label: string; value: string; change: string; detail: string; tone: string }) { return <article className={`studio-metric ${tone}`}><div className="metric-icon">{icon}</div><div className="metric-copy"><span>{label}</span><strong>{value}</strong><small><b>{change}</b> {detail}</small></div><div className="metric-spark"><i /><i /><i /><i /><i /></div></article>; }
function EmptyProjects() { return <div className="empty-dashboard"><Layers3 size={22} /><strong>No projects yet</strong><Link href="/admin/projects">Create your first project</Link></div>; }
