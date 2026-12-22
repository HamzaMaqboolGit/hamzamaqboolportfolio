import Image from "next/image";
import Link from "next/link";
import { getSite } from "@/lib/content";
import { Reveal } from "@/components/motion";
export const metadata = { title: "About" };
export default async function About() {
  const s = await getSite();
  const c = s.content.find((c) => c.key === "about")!;
  return (
    <main id="main" className="section page-space">
      <div className="about-grid">
        <Reveal>
          <span className="eyebrow">A little about me</span>
          <h1 className="page-title">{c.title}</h1>
          <p className="page-intro">{s.settings.role}</p>
          <div className="about-copy">
            {c.body.split("\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Link className="button" href="/contact">
            Let’s talk
          </Link>
        </Reveal>
        <Reveal className="about-portrait">
          <Image
            src={c.image || "/media/portrait.webp"}
            alt="Illustrative placeholder portrait"
            fill
            sizes="50vw"
          />
        </Reveal>
      </div>
    </main>
  );
}
