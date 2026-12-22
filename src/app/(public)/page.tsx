import Link from "next/link";
import Image from "next/image";
import { getSite } from "@/lib/content";
import { Reveal, Accordion, Counter, HeroHeading } from "@/components/motion";
import { ProjectGrid } from "@/components/site";
export async function generateMetadata() {
  const s = await getSite();
  return {
    title: s.settings.siteTitle,
    description: s.settings.siteDescription,
  };
}
export default async function Home() {
  const site = await getSite();
  const content = (key: string) => site.content.find((c) => c.key === key)!;
  const hero = content("hero");
  return (
    <main id="main">
      <section className="hero">
        <Reveal className="portrait-wrap">
          <Image
            src={hero.image || "/media/portrait.webp"}
            alt={site.settings.name}
            fill
            priority
            sizes="(max-width:700px) 100vw, 65vw"
            className="portrait"
          />
        </Reveal>
        <div className="hero-content">
          <Reveal className="hero-title" delay={0.15}>
            <div className="availability">
              <span />
              {site.settings.availability}
            </div>
            <HeroHeading text={hero.title} />
          </Reveal>
          <Reveal className="hero-intro" delay={0.5}>
            <p>{hero.body}</p>
            <Link href="/contact" className="button">
              Let’s create together
            </Link>
          </Reveal>
        </div>
      </section>
      <section className="section" id="works">
        <Reveal className="section-header">
          <h2>Featured works</h2>
          <Link href="/works" className="button subtle">
            All Works
          </Link>
        </Reveal>
        <ProjectGrid projects={site.projects.filter((p) => p.featured)} />
      </section>
      <section className="section achievement-grid" aria-label="Highlights">
        <Reveal className="achievement pale">
          {site.achievements.slice(0, 1).map((a) => (
            <div key={a.title}>
              <div className="award-mark" aria-hidden="true">
                ✳ <span>✧</span>
              </div>
              <h3>{a.title}</h3>
              <p>{a.description}</p>
              {a.image && (
                <div className="award-image">
                  <Image
                    src={a.image}
                    alt="Concept design preview"
                    fill
                    sizes="33vw"
                  />
                </div>
              )}
            </div>
          ))}
        </Reveal>
        <Reveal className="achievement quote-card" delay={0.12}>
          <span className="quote-mark">“</span>
          {site.testimonials.slice(0, 1).map((t) => (
            <figure key={t.name}>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <span className="avatar">✳</span>
                <span>
                  {t.name}
                  <small>{t.role}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </Reveal>
        <Reveal className="achievement statistics pale" delay={0.24}>
          <span className="trust-badge">Thoughtful by design</span>
          <div>
            {site.statistics.map((s, i) => (
              <div className="stat" key={s.title}>
                <span>
                  <Counter value={s.value} suffix={s.suffix} /> {s.title}
                </span>
                <b className={`stat-icon color-${i}`}>✧</b>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
      <section className="section services">
        <Reveal className="split-heading">
          <span className="eyebrow">Services</span>
          <h2>{content("services").title}</h2>
        </Reveal>
        <div className="service-grid">
          {site.services.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <Link href="/contact" className={`service-card service-${i}`}>
                <div className="service-title">
                  <h3>{s.title}</h3>
                  <span aria-hidden="true">✳</span>
                </div>
                <div className="service-body">
                  <p>{s.description}</p>
                  <div className="service-image">
                    <Image
                      src={s.image}
                      alt={`${s.title} concept`}
                      fill
                      sizes="33vw"
                    />
                  </div>
                  <div className="service-tags">
                    {s.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <span className="service-action">Start a project</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="dark workflow">
        <div className="section">
          <Reveal className="split-heading">
            <span className="eyebrow">How it works</span>
            <h2>{content("workflow").title}</h2>
          </Reveal>
          <div className="workflow-list">
            {site.workflow.map((s, i) => (
              <Reveal
                className={`workflow-card step-${i}`}
                key={s.title}
                delay={0.06}
              >
                <span className="step-number">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="section faq-section">
        <Reveal>
          <span className="eyebrow">FAQs</span>
          <h2>{content("faq").title}</h2>
          <Link href="/contact" className="button">
            Get in touch
          </Link>
        </Reveal>
        <Reveal className="faq-panel" delay={0.1}>
          <div className="help-badge">A few helpful answers</div>
          <Accordion items={site.faqs} />
        </Reveal>
      </section>
    </main>
  );
}
