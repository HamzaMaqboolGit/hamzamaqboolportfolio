"use client";
import { useEffect, useState } from "react";
import { Circle, Pause, Play, Radio } from "lucide-react";
export function AnalyticsLive() {
  const [live, setLive] = useState({ active: 3, page: "/", country: "Pakistan", device: "Desktop", updated: "just now" });
  const [running, setRunning] = useState(true);
  useEffect(() => { if (!running) return; const timer = window.setInterval(async () => { try { const response = await fetch("/api/admin/analytics/live", { cache: "no-store" }); if (response.ok) setLive(await response.json()); } catch { /* keep the last live sample */ } }, 10000); return () => window.clearInterval(timer); }, [running]);
  return <section className="live-analytics"><div className="live-head"><div><span className="live-status"><Circle size={8} fill="currentColor" /> Live visitors</span><strong>{live.active}</strong><small>active sessions right now</small></div><button onClick={() => setRunning((value) => !value)}>{running ? <Pause size={14} /> : <Play size={14} />} {running ? "Pause updates" : "Resume updates"}</button></div><div className="live-events"><span><Radio size={14} /> {live.page}</span><span>{live.country}</span><span>{live.device}</span><time>{live.updated}</time></div></section>;
}
