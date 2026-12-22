import Link from "next/link";
import Image from "next/image";
import { SiteData } from "@/lib/content";
import { Reveal } from "./motion";
export function ProjectGrid({
  projects,
}: {
  projects: Array<SiteData["projects"][number]>;
}) {
  return (
    <div className="project-grid">
      {projects.map((p, i) => (
        <Reveal key={p.slug} delay={(i % 2) * 0.1}>
          <Link className="project-card" href={`/works/${p.slug}`}>
            <Image
              src={p.image}
              alt={`${p.title}${p.isConcept ? " — concept project" : ""}`}
              fill
              priority={i === 0}
              sizes="(max-width: 700px) 100vw, 50vw"
            />
            <div className="project-shade" />
            <div className="project-label">
              <h3>{p.title}</h3>
              <div className="tags">
                <span>
                  {p.isConcept
                    ? "Concept project"
                    : ("category" in p && p.category?.title) || "Selected work"}
                </span>
                <span>{p.stack[0]}</span>
              </div>
            </div>
            <span className="card-open">View project</span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
export function Footer({ site }: { site: SiteData }) {
  return (
    <footer className="dark footer">
      <Reveal>
        <div className="sculpture" aria-hidden="true">
          ✳
        </div>
        <h2>{site.settings.footerTitle}</h2>
        <Link
          className="button white"
          href="/contact?type=booking"
        >
          Book a Call
        </Link>
      </Reveal>
      <div className="footer-links">
        <div>
          <p>Navigation</p>
          {["Home", "Works", "About", "Contact"].map((n) => (
            <Link key={n} href={n === "Home" ? "/" : "/" + n.toLowerCase()}>
              {n}
            </Link>
          ))}
        </div>
        <div>
          <p>Connect</p>
          {site.socials.map((s) => (
            <a
              href={s.url}
              key={s.title}
              target="_blank"
              rel="noopener noreferrer"
            >
              {s.title}
            </a>
          ))}
          <Link href="/contact">Send a message</Link>
        </div>
        <div>
          <p>Let’s create</p>
          <Link href="/contact?type=booking">Start a project</Link>
          <Link href="/about">Get to know me</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {site.settings.name}. All rights
          reserved.
        </span>
        <span>Thoughtfully designed. Carefully built.</span>
      </div>
    </footer>
  );
}
