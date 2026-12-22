import { getSite } from "@/lib/content";
import { Reveal } from "@/components/motion";
import { ContactForm } from "@/components/contact-form";
export const metadata = { title: "Contact" };
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const s = await getSite();
  const { type } = await searchParams;
  return (
    <main id="main" className="section page-space contact-grid">
      <Reveal>
        <span className="eyebrow">Let’s make something meaningful</span>
        <h1 className="page-title">Your next chapter starts here.</h1>
        <p className="page-intro">
          Have an idea in mind? Tell me a little about your project and let’s
          explore the possibilities.
        </p>
        {s.settings.email && (
          <a className="contact-email" href={`mailto:${s.settings.email}`}>
            {s.settings.email}
          </a>
        )}
        <p className="contact-note">
          Prefer a conversation? Choose an introductory call in the form, and
          we’ll arrange a time by email.
        </p>
      </Reveal>
      <Reveal delay={0.15}>
        <ContactForm booking={type === "booking"} />
      </Reveal>
    </main>
  );
}
