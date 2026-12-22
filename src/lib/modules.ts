import { z } from "zod";
const text = z.string().trim().min(1).max(20000);
const short = z.string().trim().min(1).max(250);
const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(150);
const image = z
  .string()
  .max(1000)
  .refine(
    (v) => /^\/(?:media|uploads)\/[a-zA-Z0-9._-]+$/.test(v),
    "Choose a local media or uploaded image",
  );
const optionalImage = z.union([image, z.literal("")]).optional();
const status = z.enum(["draft", "published"]);
const position = z.number().int().min(0).max(100000);
const url = z
  .string()
  .url()
  .max(1000)
  .refine((v) => /^https?:\/\//.test(v));
export type Field = {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "image"
    | "list"
    | "number"
    | "status"
    | "boolean"
    | "category"
    | "url"
    | "date"
    | "richtext";
};
export type Module = {
  label: string;
  singular: string;
  model: string;
  fields: Field[];
  schema: z.ZodType;
  readOnly?: boolean;
  fixed?: boolean;
};
const f = (
  key: string,
  label: string,
  type: Field["type"] = "text",
): Field => ({ key, label, type });
export const modules: Record<string, Module> = {
  projects: {
    label: "Projects",
    singular: "Project",
    model: "project",
    fields: [
      f("title", "Project title"),
      f("slug", "URL slug"),
      f("description", "Description", "textarea"),
      f("image", "Cover image", "image"),
      f("gallery", "Gallery paths (one per line)", "list"),
      f("stack", "Technology stack (one per line)", "list"),
      f("results", "Results and outcomes", "textarea"),
      f("liveUrl", "Live website URL", "url"),
      f("categoryId", "Category", "category"),
      f("featured", "Featured project", "boolean"),
      f("isConcept", "Illustrative concept project", "boolean"),
      f("status", "Status", "status"),
      f("position", "Order", "number"),
    ],
    schema: z.object({
      title: short,
      slug,
      description: text,
      image,
      gallery: z.array(image).max(30),
      stack: z.array(short).max(30),
      results: text,
      liveUrl: z
        .union([url, z.literal("")])
        .optional()
        .transform((v) => v || null),
      categoryId: z
        .string()
        .optional()
        .transform((v) => v || null),
      featured: z.boolean(),
      isConcept: z.boolean(),
      status,
      position,
    }),
  },
  categories: {
    label: "Categories",
    singular: "Category",
    model: "category",
    fields: [f("title", "Category name"), f("slug", "URL slug")],
    schema: z.object({ title: short, slug }),
  },
  media: {
    label: "Media library",
    singular: "Media",
    model: "media",
    fields: [f("title", "File name"), f("alt", "Alt text"), f("caption", "Caption", "textarea"), f("folder", "Folder"), f("tags", "Tags (one per line)", "list")],
    schema: z.object({ title: short, alt: z.string().max(500), caption: z.string().max(2000), folder: short, tags: z.array(short).max(30) }),
  },
  homepage: {
    label: "Homepage content",
    singular: "Content block",
    model: "content",
    fields: [
      f("key", "Content key"),
      f("title", "Heading", "textarea"),
      f("body", "Body copy", "richtext"),
      f("image", "Image", "image"),
    ],
    schema: z.object({
      key: z.enum(["hero", "services", "workflow", "faq", "about"]),
      title: text,
      body: text,
      image: optionalImage,
    }),
    fixed: true,
  },
  contentBlocks: {
    label: "Content blocks",
    singular: "Content block",
    model: "content",
    fields: [f("key", "Block key"), f("page", "Page"), f("slot", "Slot"), f("type", "Type"), f("title", "Heading", "textarea"), f("body", "Body", "richtext"), f("image", "Image", "image"), f("visible", "Visible", "boolean"), f("position", "Order", "number"), f("animation", "Animation")],
    schema: z.object({ key: z.string().regex(/^[a-z0-9-]+$/).max(150), page: short, slot: short, type: z.enum(["text", "richtext", "image", "video", "button", "badge"]), title: text, body: text, image: optionalImage, visible: z.boolean(), position, animation: short }),
  },
  about: {
    label: "About page",
    singular: "About page",
    model: "content",
    fields: [
      f("key", "Content key"),
      f("title", "Heading"),
      f("body", "Your story", "richtext"),
      f("image", "Portrait", "image"),
    ],
    schema: z.object({
      key: z.literal("about"),
      title: text,
      body: text,
      image: optionalImage,
    }),
    fixed: true,
  },
  services: {
    label: "Services",
    singular: "Service",
    model: "service",
    fields: [
      f("title", "Service name"),
      f("description", "Description", "textarea"),
      f("image", "Image", "image"),
      f("tags", "Tags (one per line)", "list"),
      f("status", "Status", "status"),
      f("position", "Order", "number"),
    ],
    schema: z.object({
      title: short,
      description: text,
      image,
      tags: z.array(short).max(20),
      status,
      position,
    }),
  },
  experience: {
    label: "Experience",
    singular: "Experience",
    model: "experience",
    fields: [f("company", "Company"), f("role", "Role"), f("description", "Description", "textarea"), f("startDate", "Start date", "date"), f("endDate", "End date", "date"), f("current", "Current role", "boolean"), f("position", "Order", "number")],
    schema: z.object({ company: short, role: short, description: text, startDate: z.coerce.date(), endDate: z.union([z.coerce.date(), z.literal("")]).optional().transform((v) => v || null), current: z.boolean(), position }),
  },
  skills: {
    label: "Skills",
    singular: "Skill",
    model: "skill",
    fields: [f("title", "Skill"), f("category", "Category"), f("level", "Level", "number"), f("position", "Order", "number")],
    schema: z.object({ title: short, category: short, level: z.number().int().min(0).max(100), position }),
  },
  testimonials: {
    label: "Testimonials",
    singular: "Testimonial",
    model: "testimonial",
    fields: [
      f("name", "Client name"),
      f("role", "Role and company"),
      f("quote", "Quote", "richtext"),
      f("image", "Portrait", "image"),
      f("status", "Status", "status"),
      f("position", "Order", "number"),
    ],
    schema: z.object({
      name: short,
      role: short,
      quote: text,
      image: optionalImage,
      status,
      position,
    }),
  },
  achievements: {
    label: "Achievements",
    singular: "Achievement",
    model: "achievement",
    fields: [
      f("title", "Title"),
      f("description", "Description", "textarea"),
      f("image", "Image", "image"),
      f("position", "Order", "number"),
    ],
    schema: z.object({
      title: short,
      description: text,
      image: optionalImage,
      position,
    }),
  },
  statistics: {
    label: "Statistics",
    singular: "Statistic",
    model: "statistic",
    fields: [
      f("title", "Label"),
      f("value", "Value", "number"),
      f("suffix", "Suffix"),
      f("position", "Order", "number"),
    ],
    schema: z.object({
      title: short,
      value: z.number().int().min(0).max(10000000),
      suffix: z.string().max(10),
      position,
    }),
  },
  workflow: {
    label: "Workflow",
    singular: "Workflow step",
    model: "workflowStep",
    fields: [
      f("title", "Step title"),
      f("description", "Description", "textarea"),
      f("position", "Order", "number"),
    ],
    schema: z.object({ title: short, description: text, position }),
  },
  faqs: {
    label: "FAQ manager",
    singular: "FAQ",
    model: "faq",
    fields: [
      f("question", "Question"),
      f("answer", "Answer", "richtext"),
      f("status", "Status", "status"),
      f("position", "Order", "number"),
    ],
    schema: z.object({ question: short, answer: text, status, position }),
  },
  contacts: {
    label: "Contact submissions",
    singular: "Submission",
    model: "inquiry",
    fields: [
      f("name", "Name"),
      f("email", "Email"),
      f("message", "Message", "textarea"),
      f("status", "Status"),
    ],
    schema: z.object({ status: z.enum(["new", "read", "archived"]) }),
    readOnly: true,
  },
  bookings: {
    label: "Booking inquiries",
    singular: "Booking inquiry",
    model: "inquiry",
    fields: [
      f("name", "Name"),
      f("email", "Email"),
      f("message", "Message", "textarea"),
      f("status", "Status"),
    ],
    schema: z.object({ status: z.enum(["new", "read", "archived"]) }),
    readOnly: true,
  },
  socials: {
    label: "Social links",
    singular: "Social link",
    model: "socialLink",
    fields: [
      f("title", "Platform name"),
      f("url", "Profile URL", "url"),
      f("position", "Order", "number"),
    ],
    schema: z.object({ title: short, url, position }),
  },
  seo: {
    label: "SEO settings",
    singular: "SEO setting",
    model: "setting",
    fields: [f("key", "Setting key"), f("value", "Value", "textarea")],
    schema: z.object({
      key: z.enum(["siteTitle", "siteDescription"]),
      value: short,
    }),
    fixed: true,
  },
  settings: {
    label: "General settings",
    singular: "Setting",
    model: "setting",
    fields: [f("key", "Setting key"), f("value", "Value")],
    schema: z
      .object({
        key: z.enum([
          "name",
          "role",
          "email",
          "availability",
          "footerTitle",
          "bookingUrl",
          "defaultTimezone", "dateFormat", "timeFormat", "maintenanceMode", "maintenanceMessage", "notificationSound", "notificationVolume", "spamThreshold", "siteLogo", "favicon", "cursorStyle", "darkMode", "theme", "fontFamily", "headingFont", "animationsEnabled", "animationSpeed", "notificationsEnabled", "urgentAlerts", "soundMuted", "spamProtection", "analyticsEnabled", "analyticsRetention", "sessionDuration", "require2fa", "loginAlerts", "backupFrequency", "backupEmail", "smtpProvider", "smtpHost", "smtpPort", "smtpEncryption", "smtpUsername", "smtpPassword", "smtpSenderName", "smtpSenderEmail", "smtpReplyTo", "smtpTimeout",
        ]),
        value: z.string().trim().max(1000),
      })
      .superRefine((data, ctx) => {
        const booleanKeys = ["darkMode", "animationsEnabled", "notificationsEnabled", "urgentAlerts", "soundMuted", "spamProtection", "analyticsEnabled", "maintenanceMode", "require2fa", "loginAlerts"];
        const numberKeys = ["smtpPort", "smtpTimeout", "notificationVolume", "spamThreshold"];
        if (booleanKeys.includes(data.key) && !["true", "false"].includes(data.value)) ctx.addIssue({ code: "custom", message: "Use true or false" });
        if (numberKeys.includes(data.key) && !/^\d{1,6}$/.test(data.value)) ctx.addIssue({ code: "custom", message: "Use a valid number" });
        if (numberKeys.includes(data.key)) {
          const numeric = Number(data.value);
          const validRange = data.key === "notificationVolume" || data.key === "spamThreshold" ? numeric >= 0 && numeric <= 100 : data.key === "smtpPort" ? numeric >= 1 && numeric <= 65535 : numeric >= 100 && numeric <= 120000;
          if (!validRange) ctx.addIssue({ code: "custom", message: "Value is outside the allowed range" });
        }
        if (data.key === "theme" && !["light", "dark", "system"].includes(data.value)) ctx.addIssue({ code: "custom", message: "Choose light, dark, or system" });
        if (data.key === "smtpEncryption" && !["tls", "ssl", "none"].includes(data.value)) ctx.addIssue({ code: "custom", message: "Choose tls, ssl, or none" });
        if (["smtpSenderEmail", "smtpReplyTo", "backupEmail"].includes(data.key) && data.value && !z.email().safeParse(data.value).success) ctx.addIssue({ code: "custom", message: "Use a valid email address" });
        if (["siteLogo", "favicon"].includes(data.key) && data.value && !/^\/(?:uploads|media)\/[a-zA-Z0-9._-]+$/.test(data.value)) ctx.addIssue({ code: "custom", message: "Choose a local uploaded asset" });
        if (data.key === "email" && !z.email().safeParse(data.value).success)
          ctx.addIssue({
            code: "custom",
            message: "Use a valid email address",
          });
        if (
          data.key === "bookingUrl" &&
          !(
            /^\/contact(?:\?type=booking)?$/.test(data.value) ||
            url.safeParse(data.value).success
          )
        )
          ctx.addIssue({
            code: "custom",
            message: "Use /contact?type=booking or a full HTTPS booking URL",
          });
      }),
    fixed: true,
  },
  notifications: {
    label: "Notifications",
    singular: "Notification",
    model: "notification",
    fields: [f("title", "Title"), f("message", "Message", "textarea"), f("category", "Category"), f("severity", "Severity"), f("read", "Read", "boolean")],
    schema: z.object({ title: short, message: text, category: short, severity: z.enum(["info", "warning", "error", "success"]), read: z.boolean() }),
  },
  audit: {
    label: "Audit log",
    singular: "Audit event",
    model: "auditLog",
    fields: [f("action", "Action"), f("entity", "Entity"), f("entityId", "Entity ID"), f("metadata", "Metadata", "textarea")],
    schema: z.object({ action: short, entity: short, entityId: z.string().max(200).optional(), metadata: z.string().max(20000).optional() }),
    readOnly: true,
  },
  spam: {
    label: "Spam events",
    singular: "Spam event",
    model: "spamEvent",
    fields: [f("email", "Email"), f("ip", "IP address"), f("reason", "Reason")],
    schema: z.object({}),
    readOnly: true,
  },
  scheduled: {
    label: "Scheduled publishing",
    singular: "Schedule",
    model: "scheduledPublish",
    fields: [f("projectId", "Project ID"), f("publishAt", "Publish date", "date"), f("unpublishAt", "Unpublish date", "date"), f("status", "Status", "status")],
    schema: z.object({ projectId: z.string().min(1), publishAt: z.coerce.date(), unpublishAt: z.union([z.coerce.date(), z.literal("")]).optional().transform((v) => v || null), status: z.enum(["scheduled", "published", "expired"]) }),
  },
};
export function moduleWhere(key: string) {
  if (key === "about") return { key: "about" };
  if (key === "homepage") return { key: { not: "about" } };
  if (key === "contacts") return { kind: "contact" };
  if (key === "bookings") return { kind: "booking" };
  if (key === "seo") return { key: { in: ["siteTitle", "siteDescription"] } };
  if (key === "settings")
    return { key: { notIn: ["siteTitle", "siteDescription"] } };
  return {};
}
