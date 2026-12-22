"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { OverlayProvider, useOverlay } from "@/components/overlay-provider";
import {
  LayoutDashboard, Folder, Tags, Image, FileText, User, Layers, MessageSquare,
  Award, ChartNoAxesColumn, Route, HelpCircle, Inbox, Calendar, Link2, Search,
  Settings, PanelLeftClose, PanelLeftOpen, LogOut, ExternalLink, BriefcaseBusiness,
  Sparkles, Bell, ShieldCheck, Clock3, X, Command, ChevronDown, Menu,
} from "lucide-react";

type NavItem = readonly [string, string, React.ComponentType<{ size?: number }>];
type NavGroup = { key: string; label: string; items: readonly NavItem[] };

const groups: readonly NavGroup[] = [
  { key: "overview", label: "Overview", items: [["", "Dashboard", LayoutDashboard]] },
  { key: "website", label: "Website", items: [
    ["homepage", "Homepage", FileText], ["contentBlocks", "Content blocks", FileText], ["about", "About", User], ["services", "Services", Layers],
    ["experience", "Experience", BriefcaseBusiness], ["skills", "Skills", Sparkles], ["testimonials", "Testimonials", MessageSquare],
    ["achievements", "Achievements", Award], ["statistics", "Statistics", ChartNoAxesColumn], ["workflow", "Workflow", Route], ["faqs", "FAQs", HelpCircle],
  ] },
  { key: "portfolio", label: "Portfolio", items: [["projects", "Projects", Folder], ["categories", "Categories", Tags], ["media", "Media library", Image]] },
  { key: "communication", label: "Communication", items: [["contacts", "Contact submissions", Inbox], ["bookings", "Booking inquiries", Calendar], ["notifications", "Notifications", Bell], ["spam", "Spam events", ShieldCheck]] },
  { key: "system", label: "System", items: [["analytics", "Analytics", ChartNoAxesColumn], ["seo", "SEO", Search], ["settings", "General settings", Settings], ["scheduled", "Scheduled publishing", Clock3], ["audit", "Audit log", ShieldCheck], ["profile", "Admin profile", User]] },
] as const;

type FlatItem = { slug: string; title: string; Icon: React.ComponentType<{ size?: number }>; group: string };
const allItems: FlatItem[] = groups.flatMap((group) => group.items.map(([slug, title, Icon]) => ({ slug, title, Icon, group: group.label })));

export function AdminShell({ children, name }: { children: React.ReactNode; name: string }) {
  return <OverlayProvider><AdminShellContent name={name}>{children}</AdminShellContent></OverlayProvider>;
}

function AdminShellContent({ children, name }: { children: React.ReactNode; name: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ overview: true, website: true, portfolio: true, communication: true, system: true });
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; message: string; severity: string; read: boolean }>>([]);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const { openOverlay, dismissOverlay } = useOverlay();
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    try { const saved = localStorage.getItem("portfolio-admin-groups"); if (saved) setOpenGroups(JSON.parse(saved)); } catch { /* ignore malformed preference */ }
  }, []);
  useEffect(() => { localStorage.setItem("portfolio-admin-groups", JSON.stringify(openGroups)); }, [openGroups]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openPalette(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    fetch("/api/admin/notifications", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((data) => data?.rows && setNotifications(data.rows)).catch(() => undefined);
  }, [path]);

  const matches = useMemo(() => allItems.filter((item) => `${item.title} ${item.group}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const activeLabel = allItems.find((item) => path === "/admin" + (item.slug ? `/${item.slug}` : ""))?.title || "Dashboard";
  const unread = notifications.filter((item) => !item.read).length;
  function toggleGroup(key: string) { setOpenGroups((current) => ({ ...current, [key]: !current[key] })); }
  async function logout() { const response = await fetch("/api/auth", { method: "DELETE" }); if (response.ok) { router.push("/admin/login"); router.refresh(); } }
  function openPalette() {
    const opened = openOverlay({ id: "command-palette", priority: "modal", onClose: () => { setPaletteOpen(false); setQuery(""); } });
    if (opened) setPaletteOpen(true);
  }
  function closePalette() { dismissOverlay("command-palette"); }
  function toggleNotifications() {
    if (noticeOpen) { dismissOverlay("notifications-popover"); return; }
    const opened = openOverlay({ id: "notifications-popover", priority: "popover", onClose: () => setNoticeOpen(false) });
    if (opened) setNoticeOpen(true);
  }
  function closeNotifications() { dismissOverlay("notifications-popover"); }
  function openMobileNav() {
    const opened = openOverlay({ id: "mobile-navigation", priority: "drawer", onClose: () => setMobileOpen(false) });
    if (opened) setMobileOpen(true);
  }
  function closeMobileNav() { dismissOverlay("mobile-navigation"); }

  return (
    <div className={`admin-shell ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      {mobileOpen && <button className="admin-scrim" aria-label="Close navigation" onClick={closeMobileNav} />}
      <aside className="admin-sidebar">
        <div className="admin-brand"><span className="brand-symbol">H</span>{!collapsed && <span>Studio<span className="brand-dot">.</span></span>}</div>
        <button className="sidebar-toggle" aria-label="Toggle sidebar" onClick={() => setCollapsed((value) => !value)}>{collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}</button>
        <nav aria-label="Dashboard navigation">
          {groups.map((group) => <div className="nav-group" key={group.key}>
            {group.items.length > 1 && !collapsed ? <button className="nav-group-title" onClick={() => toggleGroup(group.key)}>{group.label}<ChevronDown size={14} className={openGroups[group.key] ? "" : "closed"} /></button> : <span className="nav-group-label">{!collapsed && group.label}</span>}
            <AnimatePresence initial={false}>
              {(openGroups[group.key] || group.items.length === 1 || collapsed) && <motion.div className="admin-nav-items" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .2 }}>
                {group.items.map(([slug, title, Icon]) => <Link title={title} className={path === "/admin" + (slug ? `/${slug}` : "") ? "active" : ""} key={slug} href={`/admin${slug ? `/${slug}` : ""}`} onClick={() => { if (mobileOpen) closeMobileNav(); }}><Icon size={17} />{!collapsed && <span>{title}</span>}</Link>)}
              </motion.div>}
            </AnimatePresence>
          </div>)}
        </nav>
        <div className="sidebar-bottom"><Link href="/" target="_blank"><ExternalLink size={17} />{!collapsed && "View website"}</Link><button onClick={logout}><LogOut size={17} />{!collapsed && "Sign out"}</button></div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><button className="mobile-menu-button" aria-label="Open navigation" onClick={openMobileNav}><Menu size={19} /></button><span>{activeLabel}</span><span className="breadcrumb">/ Portfolio Studio</span></div>
          <div className="admin-top-actions"><button className="global-search-trigger" onClick={openPalette}><Search size={15} /> Search <kbd><Command size={11} /> K</kbd></button><button className="notification-trigger" aria-label="Notifications" onClick={toggleNotifications}><Bell size={17} />{unread > 0 && <b>{unread > 9 ? "9+" : unread}</b>}</button><Link href="/" target="_blank" className="topbar-view">↗ &nbsp; View site</Link><Link href="/admin/settings" className="topbar-publish">Publish changes</Link><span className="admin-avatar" title={name}>{name.slice(0, 1).toUpperCase()}</span></div>
          {noticeOpen && <div className="notification-layer" role="presentation" onClick={closeNotifications}><div className="notification-popover" role="dialog" aria-modal="true" aria-label="Notifications" onClick={(event) => event.stopPropagation()}><div className="notification-popover-head"><strong>Notifications</strong><button aria-label="Close notifications" onClick={closeNotifications}><X size={15} /></button></div>{notifications.length ? notifications.slice(0, 5).map((item) => <div className={`notification-row ${item.severity}`} key={item.id}><span>{item.severity === "error" ? "!" : "•"}</span><div><strong>{item.title}</strong><p>{item.message}</p></div></div>) : <div className="notification-empty"><Bell size={18} />You’re all caught up.</div>}<Link href="/admin/notifications" onClick={closeNotifications}>View notification history <ArrowIcon /></Link></div></div>}
        </header>
        <AnimatePresence mode="wait" initial={false}><motion.main key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: .24 }}>{children}</motion.main></AnimatePresence>
      </div>
      {paletteOpen && <div className="command-overlay" role="dialog" aria-modal="true" aria-label="Command palette" onClick={closePalette}><div className="command-palette" onClick={(event) => event.stopPropagation()}><div className="command-input"><Search size={18} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages and actions…" /><kbd>Esc</kbd></div><div className="command-results">{matches.map(({ slug, title, Icon, group }) => <Link href={`/admin${slug ? `/${slug}` : ""}`} key={slug} onClick={closePalette}><Icon size={16} /><span><strong>{title}</strong><small>{group}</small></span><ArrowIcon /></Link>)}{!matches.length && <p>No matching admin pages.</p>}</div></div></div>}
    </div>
  );
}

function ArrowIcon() { return <span aria-hidden="true">↗</span>; }
