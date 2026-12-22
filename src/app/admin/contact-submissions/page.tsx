import { redirect } from "next/navigation";

/** Backwards-compatible, human-readable URL for the contact inbox. */
export default function ContactSubmissionsPage() {
  redirect("/admin/contacts");
}
