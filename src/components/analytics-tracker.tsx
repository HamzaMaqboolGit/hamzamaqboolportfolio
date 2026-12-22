"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function AnalyticsTracker({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "page_view", path: pathname, referrer: document.referrer || null }), signal: controller.signal, keepalive: true }).catch(() => undefined);
    return () => controller.abort();
  }, [enabled, pathname]);
  return null;
}
