"use client";

import { useEffect } from "react";

export function ThemeProvider({ settings, children }: { settings: Record<string, string>; children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    const apply = (next: Record<string, string>) => {
      const requested = next.theme || (next.darkMode === "true" ? "dark" : "system");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = requested === "system" ? (prefersDark ? "dark" : "light") : requested;
      root.style.setProperty("--site-font", safeFont(next.fontFamily));
      root.style.setProperty("--heading-font", safeFont(next.headingFont || next.fontFamily));
      root.dataset.motion = next.animationsEnabled === "false" ? "off" : "on";
      if (next.cursorStyle === "none") root.dataset.cursor = "none"; else delete root.dataset.cursor;
    };
    apply(settings);
    const onUpdate = (event: Event) => apply((event as CustomEvent<Record<string, string>>).detail || settings);
    window.addEventListener("portfolio-settings-updated", onUpdate);
    return () => { window.removeEventListener("portfolio-settings-updated", onUpdate); delete root.dataset.cursor; };
  }, [settings]);
  return <>{children}</>;
}

function safeFont(value?: string) {
  const allowed = ["Arial", "Inter", "Helvetica Neue", "Georgia", "system-ui"];
  return allowed.includes(value || "") ? value! : "Arial";
}
