import { getSite } from "@/lib/content";
import { ProjectGrid } from "@/components/site";
import { Reveal } from "@/components/motion";
export const metadata = { title: "Selected Works" };
export default async function Works() {
  const site = await getSite();
  return (
    <main id="main" className="section page-space">
      <Reveal>
        <span className="eyebrow">Selected projects</span>
        <h1 className="page-title">
          Thoughtful work.
          <br />
          Meaningful experiences.
        </h1>
        <p className="page-intro">
          An exploration of identity, interaction, and the spaces in between.
        </p>
      </Reveal>
      <ProjectGrid projects={site.projects} />
    </main>
  );
}
