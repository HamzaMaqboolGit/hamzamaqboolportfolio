import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getSite } from "@/lib/content";
import { Reveal } from "@/components/motion";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = await getSite();
  const p = s.projects.find((p) => p.slug === slug);
  return {
    title: p?.title || "Project not found",
    description: p?.description,
    openGraph: { images: p ? [p.image] : [] },
  };
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = await getSite();
  const index = s.projects.findIndex((p) => p.slug === slug);
  const p = s.projects[index];
  if (!p) notFound();
  const prev = s.projects[(index - 1 + s.projects.length) % s.projects.length];
  const next = s.projects[(index + 1) % s.projects.length];
  return (
    <main id="main" className="section page-space">
      <Reveal>
        <Link className="text-link" href="/works">
          All projects
        </Link>
        <h1 className="page-title">{p.title}</h1>
        <p className="page-intro">{p.description}</p>
        <div className="tags dark-tags">
          {p.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </Reveal>
      <Reveal className="detail-hero">
        <Image src={p.image} alt={p.title} fill priority sizes="100vw" />
      </Reveal>
      <Reveal className="project-story">
        <span className="eyebrow">The outcome</span>
        <div>
          <h2>Every detail has a purpose.</h2>
          <p>{p.results}</p>
          {p.liveUrl && (
            <a
              className="button"
              href={p.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit live website
            </a>
          )}
        </div>
      </Reveal>
      <div className="gallery">
        {p.gallery.map((url, i) => (
          <Reveal key={url + i} className="gallery-image">
            <Image
              src={url}
              alt={`${p.title} gallery ${i + 1}`}
              fill
              sizes="100vw"
            />
          </Reveal>
        ))}
      </div>
      <nav aria-label="Project navigation" className="project-pagination">
        <Link href={`/works/${prev.slug}`}>
          <small>Previous project</small>
          {prev.title}
        </Link>
        <Link href={`/works/${next.slug}`}>
          <small>Next project</small>
          {next.title}
        </Link>
      </nav>
    </main>
  );
}
