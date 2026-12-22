"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, Globe2, Image as ImageIcon, Save, Search, ShieldCheck } from "lucide-react";

type SeoRow = { id: string; key: string; value: string };
const tabs = ["Global SEO", "Homepage SEO", "Page SEO", "Open Graph", "Twitter/X Card", "Sitemap", "Robots", "Schema", "Redirects", "Search preview"];
const keyLabel: Record<string, string> = { siteTitle: "SEO title", siteDescription: "Meta description" };

export function SeoCenter({ initialRows }: { initialRows: SeoRow[] }) {
  const rowMap = useMemo(() => Object.fromEntries(initialRows.map((row) => [row.key, row])), [initialRows]);
  const [active, setActive] = useState(tabs[0]);
  const [title, setTitle] = useState(initialRows.find((r) => r.key === "siteTitle")?.value || "Muhammad Hamza — Design and development");
  const [description, setDescription] = useState(initialRows.find((r) => r.key === "siteDescription")?.value || "Independent designer and developer creating thoughtful digital experiences.");
  const [canonical, setCanonical] = useState("https://hamzamaqbool.pro");
  const [indexable, setIndexable] = useState(true);
  const [follow, setFollow] = useState(true);
  const [sitemap, setSitemap] = useState(true);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const score = Math.min(100, Math.round((title.length > 25 ? 25 : title.length) + (description.length > 90 ? 35 : description.length * .38) + (canonical ? 20 : 0) + (indexable ? 10 : 0) + (sitemap ? 10 : 0)));
  async function save() {
    setBusy(true); setNotice("");
    try {
      for (const [key, value] of [["siteTitle", title], ["siteDescription", description]] as const) {
        const row = rowMap[key]; if (!row) continue;
        const response = await fetch("/api/admin/seo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update", id: row.id, data: { key, value } }) });
        if (!response.ok) throw new Error((await response.json()).error || "Unable to save SEO");
      }
      setNotice("SEO settings saved successfully");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to save SEO"); }
    finally { setBusy(false); }
  }
  return <div className="seo-center">
    <div className="seo-center-heading"><div><p className="admin-kicker">DISCOVERY / SEO</p><h1>Search presence</h1><p>Make every page clear to people and search engines.</p></div><button className="studio-primary-button" onClick={save} disabled={busy}><Save size={14} /> {busy ? "Saving…" : "Save SEO"}</button></div>
    <div className="seo-tabbar">{tabs.map((tab) => <button key={tab} className={active === tab ? "active" : ""} onClick={() => setActive(tab)}>{tab}</button>)}</div>
    <motion.div key={active} className="seo-workspace" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>
      {active === "Search preview" ? <div className="seo-preview-grid"><PreviewCard type="google" title={title} description={description} canonical={canonical} /><PreviewCard type="social" title={title} description={description} canonical={canonical} /></div> : <>
        <div className="seo-score-card"><div className="seo-score-ring" style={{ "--score": `${score * 3.6}deg` } as React.CSSProperties}><strong>{score}</strong><span>SEO score</span></div><div><p className="card-kicker">HEALTH CHECK</p><h2>{score > 80 ? "A strong foundation for discovery." : "A few details will improve your reach."}</h2><p>Use descriptive copy, a focused title, and a canonical URL to keep previews consistent.</p></div><div className="seo-check-list"><span><Check size={14} /> Title length</span><span><Check size={14} /> Description</span><span><ShieldCheck size={14} /> Indexing ready</span></div></div>
        <div className="seo-form-grid"><section className="seo-card"><div className="seo-card-heading"><div><p className="card-kicker">{active}</p><h2>{active === "Global SEO" ? "Default metadata" : `${active} controls`}</h2></div><Globe2 size={18} /></div><label className="seo-field"><span>SEO title <small>{title.length}/60</small></span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={70} /></label><label className="seo-field"><span>Meta description <small>{description.length}/160</small></span><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={180} rows={4} /></label><label className="seo-field"><span>Canonical URL</span><input value={canonical} onChange={(event) => setCanonical(event.target.value)} /></label></section><section className="seo-card"><div className="seo-card-heading"><div><p className="card-kicker">ROBOTS & INDEXING</p><h2>Technical visibility</h2></div><Search size={18} /></div><SeoSwitch label="Allow search indexing" checked={indexable} onChange={setIndexable} /><SeoSwitch label="Follow page links" checked={follow} onChange={setFollow} /><SeoSwitch label="Include in sitemap" checked={sitemap} onChange={setSitemap} /><div className="seo-upload-tile"><ImageIcon size={17} /><div><strong>Open Graph image</strong><small>Upload a 1200 × 630 preview image from the media library.</small></div><button>Choose image</button></div></section></div>
      </>}
      {notice && <div className={`settings-notice ${/unable|error/i.test(notice) ? "error" : "success"}`} role="status">{notice}</div>}
    </motion.div>
  </div>;
}
function SeoSwitch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) { return <button className="seo-switch-row" onClick={() => onChange(!checked)} aria-pressed={checked}><span>{label}</span><i className={checked ? "on" : ""}><b /></i></button>; }
function PreviewCard({ type, title, description, canonical }: { type: string; title: string; description: string; canonical: string }) { return <article className={`seo-preview-card ${type}`}><p className="card-kicker">{type === "google" ? "GOOGLE SEARCH" : "SOCIAL PREVIEW"}</p><div className="seo-preview-image"><ImageIcon size={22} /></div><strong>{title || "Your page title"}</strong><small>{canonical}</small><p>{description || "Your meta description will appear here."}</p></article>; }
