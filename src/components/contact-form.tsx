"use client";
import { useState } from "react";
export function ContactForm({ booking = false }: { booking?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setOk(true);
      setMessage(
        "Thank you. Your inquiry has been saved. I’ll be in touch by email.",
      );
      form.reset();
    } catch (err) {
      setOk(false);
      setMessage(
        err instanceof Error
          ? err.message
          : "Unable to send. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="contact-name">Your name</label>
        <input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-email">Email address</label>
        <input
          id="contact-email"
          name="email"
          autoComplete="email"
          type="email"
          required
          maxLength={250}
        />
      </div>
      <div className="field">
        <label htmlFor="contact-kind">What do you have in mind?</label>
        <select
          id="contact-kind"
          name="kind"
          defaultValue={booking ? "booking" : "contact"}
        >
          <option value="contact">A project or a question</option>
          <option value="booking">Book an introductory call</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="contact-message">Tell me a little about it</label>
        <textarea
          id="contact-message"
          name="message"
          required
          minLength={20}
          maxLength={5000}
          placeholder="Your idea, goals, and ideal timeline…"
        />
      </div>
      <div className="honey" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="button" disabled={busy}>
        {busy ? "Sending…" : "Send inquiry"}
      </button>
      {message && (
        <p className={`form-message ${ok ? "" : "error"}`} role="status">
          {message}
        </p>
      )}
      <p className="contact-note">
        Your details are used only to respond to your inquiry.
      </p>
    </form>
  );
}
