"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle, X } from "lucide-react";
import { RichEditor } from "@/components/rich-editor";

type Inquiry = { id: string; name?: string; email?: string; message?: string; createdAt?: string; status?: string };
export function ContactReply({ inquiry, onClose, onToast }: { inquiry: Inquiry | null; onClose: () => void; onToast: (message: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [replies, setReplies] = useState<Array<{ id: string; status: string; subject: string; createdAt: string; error?: string }>>([]);
  useEffect(() => {
    if (!inquiry) return;
    fetch(`/api/admin/contact-replies?inquiryId=${encodeURIComponent(inquiry.id)}`, { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((data) => setReplies(data?.rows || [])).catch(() => undefined);
  }, [inquiry]);
  async function submit(event: React.SyntheticEvent, send: boolean) {
    event.preventDefault();
    if (!inquiry) return;
    setBusy(true);
    const formElement = event.currentTarget instanceof HTMLFormElement ? event.currentTarget : event.currentTarget.closest("form");
    if (!formElement) return;
    const form = new FormData(formElement);
    const response = await fetch("/api/admin/contact-replies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inquiryId: inquiry.id, toEmail: form.get("toEmail"), cc: form.get("cc"), bcc: form.get("bcc"), subject: form.get("subject"), htmlBody: form.get("htmlBody"), textBody: form.get("textBody"), attachments: String(form.get("attachments") || "").split(",").map((value) => value.trim()).filter(Boolean), send }) });
    const result = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) { onToast(result.error || "Unable to save reply"); return; }
    onToast(send ? "Reply sent" : "Reply draft saved");
    onClose();
  }
  return <AnimatePresence>{inquiry && <motion.div className="reply-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.aside className="reply-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 320 }} onClick={(event) => event.stopPropagation()}><header className="reply-drawer-head"><div><p className="admin-kicker">CONTACT RESPONSE</p><h2>Reply to {inquiry.name || inquiry.email}</h2></div><button type="button" onClick={onClose} aria-label="Close reply drawer"><X size={20} /></button></header><div className="reply-original"><strong>Original message</strong><p>{inquiry.message}</p><small>{inquiry.email} · {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleString() : ""}</small></div><form className="reply-form" onSubmit={(event) => submit(event, true)}><label>Recipient<input name="toEmail" type="email" defaultValue={inquiry.email} required /></label><div className="reply-grid"><label>CC<input name="cc" placeholder="Optional" /></label><label>BCC<input name="bcc" placeholder="Optional" /></label></div><label>Subject<input name="subject" defaultValue={`Re: ${inquiry.name || "your message"}`} required /></label><label>Message<RichEditor name="htmlBody" defaultValue="<p>Hi,</p><p>Thanks for reaching out. I’ll get back to you shortly.</p>" /></label><label>Plain-text fallback<textarea name="textBody" rows={3} placeholder="Optional fallback for email clients" /></label><label>Attachments<input name="attachments" placeholder="/uploads/file.pdf, /uploads/image.webp" /><small className="field-help">Add uploaded media paths separated by commas.</small></label><div className="reply-actions"><button type="button" className="admin-button secondary" disabled={busy} onClick={(event) => submit(event, false)}>Save draft</button><button className="admin-button" disabled={busy}>{busy ? <LoaderCircle size={15} className="spin" /> : <Check size={15} />} Send email</button></div></form>{replies.length > 0 && <div className="reply-history"><strong>Previous replies</strong>{replies.map((reply) => <div key={reply.id}><span>{reply.status}</span><p>{reply.subject}</p><small>{new Date(reply.createdAt).toLocaleString()}</small></div>)}</div>}</motion.aside></motion.div>}</AnimatePresence>;
}
