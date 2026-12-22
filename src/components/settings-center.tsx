"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Image as ImageIcon, RotateCcw, Save, Send, SlidersHorizontal, Upload } from "lucide-react";
import { Toggle } from "@/components/toggle";

type SettingRow = { id: string; key: string; value: string };
type Tab = { id: string; label: string; description: string; keys: string[] };

const tabs: Tab[] = [
  { id: "appearance", label: "Appearance", description: "Set the studio mood and surface style.", keys: ["darkMode", "cursorStyle"] },
  { id: "branding", label: "Branding", description: "Keep the public identity consistent everywhere.", keys: ["name", "role", "siteLogo", "favicon"] },
  { id: "theme", label: "Theme", description: "Choose a display mode for your team and visitors.", keys: ["theme"] },
  { id: "typography", label: "Typography", description: "Tune the editorial type system.", keys: ["fontFamily", "headingFont"] },
  { id: "animations", label: "Animations", description: "Control motion without touching code.", keys: ["animationsEnabled", "animationSpeed"] },
  { id: "contact", label: "Contact", description: "Decide how people can reach you.", keys: ["email", "availability", "bookingUrl", "defaultTimezone"] },
  { id: "smtp", label: "SMTP and Email", description: "Connect reliable transactional email delivery.", keys: ["smtpProvider", "smtpHost", "smtpPort", "smtpEncryption", "smtpUsername", "smtpPassword", "smtpSenderName", "smtpSenderEmail", "smtpReplyTo", "smtpTimeout"] },
  { id: "notifications", label: "Notifications", description: "Choose which studio events deserve attention.", keys: ["notificationsEnabled", "urgentAlerts", "notificationSound"] },
  { id: "sounds", label: "Sounds", description: "Make alerts audible, quietly and intentionally.", keys: ["notificationSound", "notificationVolume", "soundMuted"] },
  { id: "spam", label: "Spam Protection", description: "Keep forms clean while avoiding false positives.", keys: ["spamProtection", "spamThreshold"] },
  { id: "analytics", label: "Analytics", description: "Control measurement and privacy defaults.", keys: ["analyticsEnabled", "analyticsRetention"] },
  { id: "maintenance", label: "Maintenance", description: "Prepare a graceful maintenance window.", keys: ["maintenanceMode", "maintenanceMessage"] },
  { id: "security", label: "Security", description: "Set safe defaults for the admin workspace.", keys: ["sessionDuration", "require2fa", "loginAlerts"] },
  { id: "backup", label: "Backup", description: "Protect your studio data and exports.", keys: ["backupFrequency", "backupEmail"] },
];

const labels: Record<string, string> = {
  name: "Display name", role: "Professional role", email: "Contact email", availability: "Availability text", bookingUrl: "Booking URL", defaultTimezone: "Default timezone", siteLogo: "Site logo path", favicon: "Favicon path", darkMode: "Dark mode", cursorStyle: "Cursor style", fontFamily: "Body font", headingFont: "Heading font", animationsEnabled: "Motion enabled", animationSpeed: "Motion speed", smtpProvider: "Email provider", smtpHost: "SMTP host", smtpPort: "SMTP port", smtpEncryption: "Encryption", smtpUsername: "SMTP username", smtpPassword: "SMTP password", smtpSenderName: "Sender name", smtpSenderEmail: "Sender email", smtpReplyTo: "Reply-to email", smtpTimeout: "Connection timeout", notificationsEnabled: "Notifications enabled", urgentAlerts: "Urgent alerts", notificationSound: "Default sound", notificationVolume: "Alert volume", soundMuted: "Mute alert sounds", spamProtection: "Spam protection", spamThreshold: "Spam score threshold", analyticsEnabled: "Analytics enabled", analyticsRetention: "Data retention", maintenanceMode: "Maintenance mode", maintenanceMessage: "Maintenance message", sessionDuration: "Session duration", require2fa: "Require two-step sign in", loginAlerts: "Login alerts", backupFrequency: "Backup frequency", backupEmail: "Backup recipient", theme: "Display theme",
};

const descriptions: Record<string, string> = {
  email: "Used for contact replies and form notifications.", availability: "A short status shown near your contact CTA.", smtpPassword: "Stored server-side and never exposed in the browser.", maintenanceMode: "Temporarily replace the public site with a calm notice.", animationsEnabled: "Respect reduced-motion preferences when enabled.", spamThreshold: "Higher scores require stronger suspicion before flagging.", notificationVolume: "A percentage from 0 to 100.",
};
const choices: Record<string, string[]> = {
  cursorStyle: ["default", "minimal", "none"], fontFamily: ["Arial", "Inter", "Helvetica Neue", "Georgia"], headingFont: ["Arial", "Inter", "Helvetica Neue", "Georgia"], animationSpeed: ["slow", "balanced", "fast"], smtpProvider: ["SMTP", "SendGrid", "Mailgun"], smtpEncryption: ["tls", "ssl", "none"], notificationSound: ["soft", "chime", "none"], defaultTimezone: ["UTC", "Europe/London", "Asia/Karachi", "America/New_York"], analyticsRetention: ["30 days", "90 days", "1 year"], backupFrequency: ["daily", "weekly", "monthly"], sessionDuration: ["7 days", "30 days", "365 days"],
};
const defaults: Record<string, string> = { darkMode: "false", cursorStyle: "default", name: "Muhammad Hamza", role: "Independent designer & developer", siteLogo: "", favicon: "", theme: "system", fontFamily: "Arial", headingFont: "Arial", animationsEnabled: "true", animationSpeed: "balanced", email: "contact@hamzamaqbool.pro", availability: "Available for select projects", bookingUrl: "/contact?type=booking", defaultTimezone: "UTC", smtpProvider: "SMTP", smtpHost: "", smtpPort: "587", smtpEncryption: "tls", smtpUsername: "", smtpPassword: "", smtpSenderName: "Portfolio Studio", smtpSenderEmail: "", smtpReplyTo: "", smtpTimeout: "10000", notificationsEnabled: "true", urgentAlerts: "true", notificationSound: "soft", notificationVolume: "70", soundMuted: "false", spamProtection: "true", spamThreshold: "5", analyticsEnabled: "true", analyticsRetention: "90 days", maintenanceMode: "false", maintenanceMessage: "We are refining a few details. Please check back soon.", sessionDuration: "365 days", require2fa: "false", loginAlerts: "true", backupFrequency: "weekly", backupEmail: "" };

function humanize(key: string) { return labels[key] || key.replace(/[A-Z]/g, (m) => ` ${m.toLowerCase()}`).replace(/^./, (m) => m.toUpperCase()); }
function isBoolean(key: string, value: string) { return ["darkMode", "animationsEnabled", "notificationsEnabled", "urgentAlerts", "soundMuted", "spamProtection", "analyticsEnabled", "maintenanceMode", "require2fa", "loginAlerts"].includes(key) || value === "true" || value === "false"; }

export function SettingsCenter({ initialRows }: { initialRows: SettingRow[] }) {
  const rowMap = useMemo(() => Object.fromEntries(initialRows.map((row) => [row.key, row])), [initialRows]);
  const [active, setActive] = useState("appearance");
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(initialRows.map((row) => [row.key, row.value])));
  const [saved, setSaved] = useState(values);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const current = tabs.find((tab) => tab.id === active) || tabs[0];
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const fields = current.keys;

  function update(key: string, value: string) { setValues((old) => ({ ...old, [key]: value })); }
  async function uploadBrandAsset(file: File, key: string) {
    setUploading(key); setNotice("");
    try {
      const form = new FormData(); form.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed");
      update(key, result.media.url);
      setNotice(`${humanize(key)} uploaded. Save changes to publish it.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Upload failed"); }
    finally { setUploading(null); if (fileInput.current) fileInput.current.value = ""; }
  }
  async function save() {
    setBusy(true); setNotice("");
    try {
      for (const key of fields) {
        if (values[key] === saved[key] || (key === "smtpPassword" && values[key] === "••••••••")) continue;
        const response = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update", id: rowMap[key]?.id, data: { key, value: values[key] } }) });
        if (!response.ok) throw new Error((await response.json()).error || "Unable to save settings");
      }
      setSaved(values); window.dispatchEvent(new CustomEvent("portfolio-settings-updated", { detail: values })); setNotice("Settings saved successfully");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to save settings"); }
    finally { setBusy(false); }
  }
  async function testSmtp() {
    setBusy(true); setNotice("");
    try {
      const recipient = values.smtpSenderEmail || values.email;
      if (!recipient) throw new Error("Add a sender email before testing SMTP.");
      const response = await fetch("/api/admin/email-test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipient }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "SMTP test failed");
      setNotice(`Test email sent to ${recipient}`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "SMTP test failed"); }
    finally { setBusy(false); }
  }
  function reset() { setValues((old) => ({ ...old, ...Object.fromEntries(fields.map((key) => [key, saved[key] || ""])) })); setNotice("Section reset"); }
  function resetDefaults() { setValues((old) => ({ ...old, ...Object.fromEntries(fields.map((key) => [key, defaults[key] ?? ""])) })); setNotice("Defaults restored. Save changes to apply them."); }
  return <div className="settings-center">
    <div className="settings-center-heading"><div><p className="admin-kicker">SYSTEM / SETTINGS</p><h1>General settings</h1><p>Shape the way your studio looks, sounds, and communicates.</p></div><div className="settings-heading-status">{dirty ? <span className="unsaved-dot">Unsaved changes</span> : <span><Check size={14} /> All changes saved</span>}</div></div>
    <div className="settings-layout">
      <aside className="settings-nav" aria-label="Settings sections"><div className="settings-nav-label"><SlidersHorizontal size={15} /> Studio controls</div>{tabs.map((tab) => <button key={tab.id} className={active === tab.id ? "active" : ""} onClick={() => setActive(tab.id)}>{tab.label}<span>›</span></button>)}</aside>
      <motion.section key={active} className="settings-workspace" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}>
        <div className="settings-section-heading"><div><p className="card-kicker">{current.label}</p><h2>{current.description}</h2></div><div className="settings-section-actions"><button className="studio-ghost-button" onClick={reset}><RotateCcw size={14} /> Reset</button><button className="studio-ghost-button" onClick={resetDefaults}>Reset to defaults</button>{active === "smtp" && <button className="studio-ghost-button" onClick={testSmtp} disabled={busy}><Send size={14} /> Test SMTP</button>}<button className="studio-primary-button" onClick={save} disabled={busy}><Save size={14} /> {busy ? "Saving…" : "Save changes"}</button></div></div>
        <div className="settings-cards">
          {fields.map((key) => <div className="settings-card" key={key}><div className="settings-field-head"><div><h3>{humanize(key)}</h3><p>{descriptions[key] || `Configure ${humanize(key).toLowerCase()} for your portfolio.`}</p></div>{isBoolean(key, values[key] || "") && <Toggle checked={values[key] === "true"} onChange={(checked) => update(key, String(checked))} label="" ariaLabel={humanize(key)} />}</div>{!isBoolean(key, values[key] || "") && key === "theme" && <div className="segmented-control">{["light", "dark", "system"].map((item) => <button type="button" key={item} className={values[key] === item ? "active" : ""} onClick={() => update(key, item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div>}{!isBoolean(key, values[key] || "") && key !== "theme" && (choices[key] ? <div className="segmented-control settings-choice-control">{choices[key].map((item) => <button type="button" key={item} className={values[key] === item ? "active" : ""} onClick={() => update(key, item)}>{item}</button>)}</div> : key === "siteLogo" || key === "favicon" ? <div className="settings-upload-field"><div className="settings-upload-row"><input className="settings-input" value={values[key] ?? ""} onChange={(event) => update(key, event.target.value)} placeholder={`Upload ${humanize(key).toLowerCase()}`} /><button type="button" className="settings-upload-button" onClick={() => { if (fileInput.current) { fileInput.current.dataset.settingKey = key; fileInput.current.click(); } }} disabled={uploading === key}><Upload size={14} /> {uploading === key ? "Uploading…" : "Upload"}</button></div>{values[key] && <div className="settings-brand-preview"><ImageIcon size={14} /><span>{values[key]}</span><img src={values[key]} alt={`${humanize(key)} preview`} onError={(event) => { event.currentTarget.style.display = "none"; }} /></div>}</div> : <input className="settings-input" type={key.toLowerCase().includes("password") ? "password" : key.toLowerCase().includes("email") ? "email" : ["smtpPort", "smtpTimeout", "notificationVolume", "spamThreshold"].includes(key) ? "number" : "text"} value={values[key] ?? ""} onChange={(event) => update(key, event.target.value)} placeholder={`Enter ${humanize(key).toLowerCase()}`} />)}</div>)}
        </div>
        <input ref={fileInput} hidden type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={(event) => { const key = event.currentTarget.dataset.settingKey; const file = event.target.files?.[0]; if (key && file) uploadBrandAsset(file, key); }} />
        {notice && <div className={`settings-notice ${/unable|error/i.test(notice) ? "error" : "success"}`} role="status">{notice}</div>}
      </motion.section>
    </div>
  </div>;
}
