"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
export function Navigation({ name, logo }: { name: string; logo?: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      removeEventListener("keydown", onKeyDown);
    };
  }, [open]);
  useEffect(() => {
    const fn = () => setScrolled(scrollY > 30);
    addEventListener("scroll", fn, { passive: true });
    return () => removeEventListener("scroll", fn);
  }, []);
  return (
    <header className={`navigation ${scrolled ? "scrolled" : ""}`}>
      <Link className="wordmark" href="/">
        {logo ? <img className="wordmark-logo" src={logo} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : null}
        <span>{name}</span>
      </Link>
      <nav
        aria-label="Main navigation"
        className={open ? "nav-links expanded" : "nav-links"}
      >
        {["Works", "About", "Contact"].map((n) => (
          <Link
            aria-current={
              path.startsWith("/" + n.toLowerCase()) ? "page" : undefined
            }
            key={n}
            href={"/" + n.toLowerCase()}
          >
            {n}
          </Link>
        ))}
      </nav>
      <Link className="button nav-cta" href="/contact">
        Let’s talk
      </Link>
      <button
        type="button"
        className="menu-toggle"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}
