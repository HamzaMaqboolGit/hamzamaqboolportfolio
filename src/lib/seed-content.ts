export const seedContent = {
  settings: {
    name: "Muhammad Hamza",
    role: "Independent designer & developer",
    email: "contact@hamzamaqbool.pro",
    availability: "Available for select projects",
    siteTitle: "Muhammad Hamza — Design & Development",
    siteDescription:
      "Independent design and development. Thoughtful digital experiences, built with care.",
    footerTitle: "Good things start with a conversation.",
    bookingUrl: "/contact?type=booking",
    defaultTimezone: "UTC",
    dateFormat: "MMM d, yyyy",
    timeFormat: "h:mm a",
    maintenanceMode: "false",
    maintenanceMessage: "We are refining a few details. Please check back soon.",
    notificationSound: "soft",
    notificationVolume: "70",
    spamThreshold: "5",
    siteLogo: "",
    favicon: "",
    cursorStyle: "default",
    darkMode: "false",
    theme: "system",
    fontFamily: "Arial",
    headingFont: "Arial",
    animationsEnabled: "true",
    animationSpeed: "balanced",
    notificationsEnabled: "true",
    urgentAlerts: "true",
    soundMuted: "false",
    spamProtection: "true",
    analyticsEnabled: "true",
    analyticsRetention: "90 days",
    sessionDuration: "365 days",
    require2fa: "false",
    loginAlerts: "true",
    backupFrequency: "weekly",
    backupEmail: "",
    smtpProvider: "SMTP",
    smtpHost: "",
    smtpPort: "587",
    smtpEncryption: "tls",
    smtpUsername: "",
    smtpPassword: "",
    smtpSenderName: "Portfolio Studio",
    smtpSenderEmail: "",
    smtpReplyTo: "",
    smtpTimeout: "10000",
  },
  content: [
    {
      key: "hero",
      title: "Turning bold ideas into thoughtful digital experiences.",
      body: "I partner with ambitious people to shape distinctive brands and build considered websites. From the first sketch to the final detail, a thoughtful approach makes all the difference.",
      image: "/media/portrait.webp",
    },
    {
      key: "services",
      title:
        "A clear vision. A considered approach. Design and development that move your business forward.",
      body: "From a new identity to a complete digital experience, let’s make something meaningful.",
    },
    {
      key: "workflow",
      title:
        "A thoughtful process, from our first conversation to the final detail. Clear steps. Shared ambition. Exceptional work.",
      body: "A collaborative approach with room for ideas and a clear path forward.",
    },
    {
      key: "faq",
      title: "A little clarity before we create something great together.",
      body: "Everything you might want to know about working together.",
    },
    {
      key: "about",
      title: "Curiosity leads. Craft follows.",
      body: "I’m an independent designer and developer working at the intersection of strategy, visual design, and technology. I believe the best digital experiences feel effortless, because every detail has been considered.\n\nThis portfolio is ready for your story. Replace this introduction with your background, interests, and the work you want to put into the world.",
      image: "/media/portrait.webp",
    },
  ],
  categories: [
    { title: "Web Design", slug: "web-design" },
    { title: "Product Design", slug: "product-design" },
    { title: "Brand Identity", slug: "brand-identity" },
  ],
  projects: [
    {
      title: "Forma Studio",
      slug: "forma-studio",
      description:
        "An independent concept for a contemporary architecture studio. An editorial digital experience that gives the work room to breathe.",
      image: "/media/forma.svg",
      gallery: ["/media/forma.svg", "/media/atlas.svg"],
      stack: ["Next.js", "TypeScript", "Motion"],
      results:
        "Concept study: a modular editorial system, accessible navigation, and a responsive project showcase. Replace with verified project outcomes.",
      isConcept: true,
      liveUrl: null,
      featured: true,
      status: "published",
      position: 0,
    },
    {
      title: "Still Objects",
      slug: "still-objects",
      description:
        "A concept storefront for everyday objects, elevated through a warm visual identity and an intuitive shopping experience.",
      image: "/media/still.svg",
      gallery: ["/media/still.svg"],
      stack: ["React", "Design systems", "Figma"],
      results:
        "Concept study: reusable product components and a focused product discovery journey.",
      isConcept: true,
      liveUrl: null,
      featured: true,
      status: "published",
      position: 1,
    },
    {
      title: "Common Ground",
      slug: "common-ground",
      description:
        "An illustrative identity and website for a community-led cultural space. Built around connection, openness, and a shared sense of place.",
      image: "/media/common.svg",
      gallery: ["/media/common.svg"],
      stack: ["Next.js", "Tailwind CSS"],
      results:
        "Concept study: a flexible event system and a distinctive, accessible visual language.",
      isConcept: true,
      liveUrl: null,
      featured: true,
      status: "published",
      position: 2,
    },
    {
      title: "Atlas Journal",
      slug: "atlas-journal",
      description:
        "A concept digital journal for the quietly curious. A clean reading experience inspired by independent publishing.",
      image: "/media/atlas.svg",
      gallery: ["/media/atlas.svg"],
      stack: ["TypeScript", "MySQL", "Motion"],
      results:
        "Concept study: a responsive publishing system with considered typography and rich storytelling.",
      isConcept: true,
      liveUrl: null,
      featured: true,
      status: "published",
      position: 3,
    },
  ],
  services: [
    {
      title: "Brand identity",
      description:
        "A distinct point of view, made visible. Thoughtful identities that bring clarity, character, and consistency to every touchpoint.",
      image: "/media/common.svg",
      tags: ["Art direction", "Visual identity", "Brand systems"],
      status: "published",
      position: 0,
    },
    {
      title: "Web development",
      description:
        "Considered design, brought to life. Fast, accessible websites with refined interactions and the flexibility to grow with your ambitions.",
      image: "/media/forma.svg",
      tags: ["Next.js websites", "Creative development", "CMS integration"],
      status: "published",
      position: 1,
    },
    {
      title: "Digital experiences",
      description:
        "Useful can be beautiful. Intuitive interfaces that connect your business goals with what people actually need.",
      image: "/media/still.svg",
      tags: ["Product design", "Design systems", "Prototyping"],
      status: "published",
      position: 2,
    },
  ],
  experience: [
    { company: "Independent", role: "Designer & developer", description: "Partnering with ambitious teams to build thoughtful digital experiences.", startDate: "2022-01-01", endDate: null, current: true, position: 0 },
  ],
  skills: [
    { title: "Art direction", level: 90, category: "Design", position: 0 },
    { title: "Next.js development", level: 85, category: "Development", position: 1 },
    { title: "Design systems", level: 82, category: "Design", position: 2 },
  ],
  testimonials: [
    {
      name: "Sample collaborator",
      role: "Illustrative testimonial · replace before launch",
      quote:
        "A space for a real client’s perspective. Add a verified testimonial that tells the story of your collaboration.",
      status: "published",
      position: 0,
    },
  ],
  achievements: [
    {
      title: "Made with intention",
      description:
        "A space for your awards, recognition, or a milestone you’re proud of. Add verified achievements before launch.",
      image: "/media/forma.svg",
      position: 0,
    },
  ],
  statistics: [
    { title: "Concept projects", value: 4, suffix: "", position: 0 },
    { title: "Creative disciplines", value: 3, suffix: "", position: 1 },
    { title: "Thoughtful process", value: 1, suffix: "", position: 2 },
  ],
  workflow: [
    {
      title: "Book a Call",
      description:
        "Tell me about your idea. We’ll talk through your goals, explore the possibilities, and see how we can work together.",
      position: 0,
    },
    {
      title: "Project Brief",
      description:
        "A shared vision starts with a clear brief. Together we’ll define the scope, timeline, and the details that matter.",
      position: 1,
    },
    {
      title: "Develop",
      description:
        "Ideas become tangible. Through thoughtful design and collaborative feedback, we refine the work into something exceptional.",
      position: 2,
    },
    {
      title: "Deliver",
      description:
        "Polished, tested, and ready for the world. You’ll receive your finished project with the guidance you need to take it forward.",
      position: 3,
    },
    {
      title: "Support",
      description:
        "The collaboration continues after launch. We’ll make sure everything runs smoothly and help you find your next steps.",
      position: 4,
    },
  ],
  faqs: [
    {
      question: "How long does a project take?",
      answer:
        "Every project is different. After our introductory conversation, you’ll receive a tailored timeline with clear milestones. Most focused websites take four to eight weeks.",
      position: 0,
      status: "published",
    },
    {
      question: "How do we collaborate?",
      answer:
        "We work closely through regular check-ins, shared previews, and focused feedback. You’ll always know what’s happening and what comes next.",
      position: 1,
      status: "published",
    },
    {
      question: "What do you need to get started?",
      answer:
        "A little context about your business, your goals, and your ideal timeline. Brand assets, content, and inspiration are helpful, but we can shape the brief together.",
      position: 2,
      status: "published",
    },
    {
      question: "Can you work with an existing identity?",
      answer:
        "Absolutely. We can extend your current visual language into a cohesive digital experience or explore a thoughtful evolution.",
      position: 3,
      status: "published",
    },
    {
      question: "What happens after launch?",
      answer:
        "You’ll receive a guided handover, access to the content dashboard, and an agreed support plan tailored to your project.",
      position: 4,
      status: "published",
    },
  ],
  socials: [] as { title: string; url: string; position: number }[],
};
