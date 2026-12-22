"use client";
import { useEffect, useState } from "react";
type Session = { id: string; createdAt: string; lastSeenAt: string; expiresAt: string; userAgent?: string; ip?: string };
export function Profile({ name, email }: { name: string; email: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  useEffect(() => { fetch("/api/admin/sessions", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((data) => setSessions(data?.rows || [])).catch(() => undefined); }, []);
  async function revoke(id?: string) {
    const response = await fetch("/api/admin/sessions", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(id ? { id } : { all: true }) });
    if (response.ok) { if (!id) window.location.href = "/admin/login"; else setSessions((current) => current.filter((session) => session.id !== id)); }
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const form = e.currentTarget;
    try {
      const response = await fetch("/api/auth", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await response.json();
      setMessage(
        response.ok
          ? "Profile saved. Other sessions were revoked if your password changed."
          : data.error,
      );
      if (response.ok) {
        (form.elements.namedItem("currentPassword") as HTMLInputElement).value =
          "";
        (form.elements.namedItem("newPassword") as HTMLInputElement).value = "";
      }
    } catch {
      setMessage("Unable to save. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="admin-panel profile-form" onSubmit={save}>
      <div className="field">
        <label htmlFor="profile-name">Display name</label>
        <input
          id="profile-name"
          name="name"
          defaultValue={name}
          required
          maxLength={100}
        />
      </div>
      <div className="field">
        <label htmlFor="profile-email">Email address</label>
        <input id="profile-email" name="email" type="email" defaultValue={email} required maxLength={200} />
        <small className="field-help">This address receives contact replies and account alerts.</small>
      </div>
      <div className="field">
        <label htmlFor="current-password">Current password</label>
        <input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <div className="field">
        <label htmlFor="new-password">
          New password (optional, at least 14 characters)
        </label>
        <input
          id="new-password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={14}
          maxLength={200}
        />
      </div>
      <button className="admin-button" disabled={busy}>
        {busy ? "Saving…" : "Save profile"}
      </button>
      {message && <p role="status">{message}</p>}
      <section className="session-panel" aria-labelledby="active-sessions-heading">
        <div className="session-panel-head"><div><h2 id="active-sessions-heading">Active sessions</h2><p>Manage devices currently signed in to your studio.</p></div><button type="button" className="admin-button danger" onClick={() => revoke()}>Log out all devices</button></div>
        {sessions.map((session) => <div className="session-row" key={session.id}><div><strong>{session.userAgent || "Unknown device"}</strong><small>{session.ip || "Unknown IP"} · Last active {new Date(session.lastSeenAt).toLocaleString()}</small></div><button type="button" className="admin-button secondary" onClick={() => revoke(session.id)}>Revoke</button></div>)}
        {!sessions.length && <p className="session-empty">No active sessions found.</p>}
      </section>
    </form>
  );
}
