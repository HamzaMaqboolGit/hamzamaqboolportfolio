"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const path = usePathname();
  useEffect(() => {
    if (reduced || matchMedia("(pointer: coarse)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true });
    const update = () => ScrollTrigger.update();
    lenis.on("scroll", update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced, path]);
  return null;
}
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  void reduced;
  return (
    <div
      className={`${className} motion-reveal`}
      style={{ "--reveal-delay": `${delay}s` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="motion-page-transition">{children}</div>;
}
export function Counter({ value, suffix }: { value: number; suffix: string }) {
  return <span>{value}{suffix}</span>;
}
export function Accordion({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="accordion">
      {items.map((item, i) => (
        <div className="faq-item" key={item.question}>
          <h3>
            <button
              id={`faq-button-${i}`}
              aria-expanded={open === i}
              aria-controls={`faq-answer-${i}`}
              onClick={() => setOpen(open === i ? null : i)}
            >
              {item.question}
              <span className={open === i ? "plus open" : "plus"}>+</span>
            </button>
          </h3>
          {open === i && (
              <div
                className="faq-answer-enter"
                id={`faq-answer-${i}`}
                role="region"
                aria-labelledby={`faq-button-${i}`}
              >
                <p>{item.answer}</p>
              </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function HeroHeading({ text }: { text: string }) {
  const reduced = useReducedMotion();
  return (
    <h1 aria-label={text}>
      {text
        .split(" ")
        .map((word, i) => (
          <span className="hero-word" key={i} aria-hidden="true">
            <span
              className="hero-word-enter"
              // Keep the word close to its final position on the server so it
              // remains readable even before the client animation starts.
              style={{ "--word-delay": `${0.15 + i * 0.025}s` } as React.CSSProperties}
            >
              {word}
            </span>
          </span>
        ))
        .reduce<React.ReactNode[]>(
          (all, word, i) => [...all, ...(i ? [" "] : []), word],
          [],
        )}
    </h1>
  );
}
