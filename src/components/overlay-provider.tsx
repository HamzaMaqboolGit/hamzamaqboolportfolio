"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type OverlayPriority = "tooltip" | "popover" | "dropdown" | "drawer" | "modal" | "confirm" | "critical";
const priorities: Record<OverlayPriority, number> = { tooltip: 10, popover: 15, dropdown: 20, drawer: 30, modal: 40, confirm: 50, critical: 60 };

type OverlayEntry = {
  id: string;
  priority: OverlayPriority;
  onClose: () => void;
  requestClose?: () => boolean;
  restoreFocus?: HTMLElement | null;
};
type OverlayContextValue = {
  activeId: string | null;
  openOverlay: (entry: Omit<OverlayEntry, "restoreFocus">, options?: { suspend?: boolean }) => boolean;
  dismissOverlay: (id: string) => void;
  releaseOverlay: (id: string) => void;
  isOverlayOpen: (id: string) => boolean;
};

const OverlayContext = createContext<OverlayContextValue | null>(null);

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = useRef<OverlayEntry | null>(null);
  const suspended = useRef<OverlayEntry[]>([]);
  const previousOverflow = useRef("");

  const restoreFocus = useCallback((entry: OverlayEntry | null) => {
    window.setTimeout(() => {
      if (entry?.restoreFocus && document.contains(entry.restoreFocus)) entry.restoreFocus.focus();
    }, 0);
  }, []);

  const finish = useCallback((id: string, invokeClose: boolean) => {
    if (active.current?.id !== id) {
      suspended.current = suspended.current.filter((entry) => entry.id !== id);
      return;
    }
    const current = active.current;
    if (invokeClose && current.requestClose && !current.requestClose()) return;
    active.current = null;
    setActiveId(null);
    if (invokeClose) current.onClose();
    restoreFocus(current);
    const parent = suspended.current.pop();
    if (parent) {
      active.current = parent;
      setActiveId(parent.id);
    }
  }, [restoreFocus]);

  const openOverlay = useCallback((entry: Omit<OverlayEntry, "restoreFocus">, options: { suspend?: boolean } = {}) => {
    const current = active.current;
    if (current?.id === entry.id) return true;
    const next: OverlayEntry = { ...entry, restoreFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null };
    if (current) {
      if (options.suspend && priorities[entry.priority] >= priorities[current.priority]) suspended.current.push(current);
      else {
        // A lower-priority overlay must never replace a critical/confirm/modal overlay.
        // Higher-priority overlays may replace lower ones after their close guard passes.
        if (priorities[entry.priority] < priorities[current.priority]) return false;
        if (current.requestClose && !current.requestClose()) return false;
        current.onClose();
        suspended.current = [];
      }
    }
    active.current = next;
    setActiveId(next.id);
    return true;
  }, []);

  const dismissOverlay = useCallback((id: string) => finish(id, true), [finish]);
  const releaseOverlay = useCallback((id: string) => finish(id, false), [finish]);
  const isOverlayOpen = useCallback((id: string) => active.current?.id === id, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && active.current) {
        event.preventDefault();
        dismissOverlay(active.current.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissOverlay]);

  useEffect(() => {
    if (activeId) {
      previousOverflow.current = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.body.dataset.overlayOpen = "true";
    } else {
      document.body.style.overflow = previousOverflow.current;
      delete document.body.dataset.overlayOpen;
    }
    return () => {
      document.body.style.overflow = previousOverflow.current;
      delete document.body.dataset.overlayOpen;
    };
  }, [activeId]);

  return <OverlayContext.Provider value={{ activeId, openOverlay, dismissOverlay, releaseOverlay, isOverlayOpen }}>{children}</OverlayContext.Provider>;
}

export function useOverlay() {
  const context = useContext(OverlayContext);
  if (!context) throw new Error("useOverlay must be used inside OverlayProvider");
  return context;
}
