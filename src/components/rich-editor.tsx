"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import CharacterCount from "@tiptap/extension-character-count";
import { Bold, Italic, Underline as UnderlineIcon, Link2, List, ListOrdered, Quote, Undo2, Redo2, Heading2, Code2 } from "lucide-react";
import { useEffect, useRef } from "react";

function Button({ label, onClick, children, active = false }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return <button type="button" className={`rich-tool ${active ? "active" : ""}`} aria-label={label} title={label} onClick={onClick}>{children}</button>;
}

export function RichEditor({ name, defaultValue = "" }: { name: string; defaultValue?: string }) {
  const hidden = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false, underline: false }), Underline, Link.configure({ openOnClick: false }), Image, TextAlign.configure({ types: ["heading", "paragraph"] }), CharacterCount.configure({ limit: 20000 })],
    content: defaultValue,
    immediatelyRender: false,
    onUpdate: ({ editor: instance }) => { if (hidden.current) hidden.current.value = instance.getHTML(); },
  });
  useEffect(() => { if (hidden.current) hidden.current.value = defaultValue; }, [defaultValue]);
  if (!editor) return <textarea name={name} defaultValue={defaultValue} rows={8} />;
  return <div className="rich-editor"><input ref={hidden} type="hidden" name={name} defaultValue={defaultValue} /><div className="rich-toolbar">
    <Button label="Bold" onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}><Bold size={15} /></Button>
    <Button label="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}><Italic size={15} /></Button>
    <Button label="Underline" onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")}><UnderlineIcon size={15} /></Button>
    <Button label="Heading" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })}><Heading2 size={15} /></Button>
    <Button label="Bullet list" onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}><List size={15} /></Button>
    <Button label="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}><ListOrdered size={15} /></Button>
    <Button label="Quote" onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")}><Quote size={15} /></Button>
    <Button label="Code" onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive("codeBlock")}><Code2 size={15} /></Button>
    <Button label="Add link" onClick={() => { const href = window.prompt("Link URL"); if (href) editor.chain().focus().setLink({ href }).run(); }}><Link2 size={15} /></Button>
    <span className="rich-divider" /><Button label="Undo" onClick={() => editor.chain().focus().undo().run()}><Undo2 size={15} /></Button><Button label="Redo" onClick={() => editor.chain().focus().redo().run()}><Redo2 size={15} /></Button>
  </div><EditorContent editor={editor} /><div className="rich-count">{editor.storage.characterCount.characters()} / 20,000 characters</div></div>;
}
