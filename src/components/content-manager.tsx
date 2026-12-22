"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { RichEditor } from "@/components/rich-editor";
import { ContactReply } from "@/components/contact-reply";
import { Toggle } from "@/components/toggle";
import { useOverlay } from "@/components/overlay-provider";
import {
  Plus,
  Search,
  MoreHorizontal,
  GripVertical,
  Image as ImageIcon,
  Upload,
  X,
  Check,
  AlertCircle,
  Trash2,
  Pencil,
  CalendarDays,
  Download,
  Copy,
  Eye,
  SlidersHorizontal,
  FileUp,
  Archive,
} from "lucide-react";
import type { Field } from "@/lib/modules";
type Row = Record<string, unknown> & { id: string };
type Config = {
  label: string;
  singular: string;
  fields: Field[];
  readOnly?: boolean;
  fixed?: boolean;
};
const builtInMedia = [
  { url: "/media/portrait.webp", title: "Portrait", kind: "image" },
  { url: "/media/forma.svg", title: "Forma", kind: "image" },
  { url: "/media/still.svg", title: "Still", kind: "image" },
  { url: "/media/common.svg", title: "Common", kind: "image" },
  { url: "/media/atlas.svg", title: "Atlas", kind: "image" },
];
export function ContentManager({
  moduleKey,
  config,
  initialRows,
  media,
  categories,
}: {
  moduleKey: string;
  config: Config;
  initialRows: Row[];
  media: { url: string; title: string; kind?: string }[];
  categories: { id: string; title: string }[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [dragged, setDragged] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mediaOptions, setMediaOptions] = useState([...media, ...builtInMedia]);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [mediaPickerField, setMediaPickerField] = useState<string | null>(null);
  const [mediaSearch, setMediaSearch] = useState("");
  const [imageValues, setImageValues] = useState<Record<string, string>>({});
  const [toggleValues, setToggleValues] = useState<Record<string, boolean>>({});
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState<Row | null>(null);
  const [replying, setReplying] = useState<Row | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState("updatedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [columns, setColumns] = useState({ details: true, status: true, actions: true });
  const [showColumns, setShowColumns] = useState(false);
  const [columnPosition, setColumnPosition] = useState({ top: 0, left: 0 });
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const pickerInput = useRef<HTMLInputElement>(null);
  const columnButton = useRef<HTMLButtonElement>(null);
  const dirtyRef = useRef(false);
  const suspendingParentRef = useRef(false);
  const { openOverlay, dismissOverlay, releaseOverlay } = useOverlay();
  const editorOverlayId = `record-editor-${moduleKey}`;
  const confirmOverlayId = `record-confirm-${moduleKey}`;
  const mediaOverlayId = `media-picker-${moduleKey}`;
  const replyOverlayId = `contact-reply-${moduleKey}`;
  const columnsOverlayId = `columns-menu-${moduleKey}`;
  useEffect(() => setRows(initialRows), [initialRows]);
  useEffect(() => setMediaOptions([...media, ...builtInMedia]), [media]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    setPage(1);
  }, [search, filter]);
  const filtered = rows.filter(
    (r) =>
      Object.values(r).join(" ").toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" || r.status === filter),
  ).sort((a, b) => {
    const left = String(a[sortKey] ?? a.title ?? a.name ?? a.updatedAt ?? "");
    const right = String(b[sortKey] ?? b.title ?? b.name ?? b.updatedAt ?? "");
    return left.localeCompare(right, undefined, { numeric: true }) * (sortDirection === "asc" ? 1 : -1);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const shown = filtered.slice((page - 1) * 8, page * 8);
  const hasStatus = config.fields.some((f) => f.key === "status");
  const ordered = config.fields.some((f) => f.key === "position");
  const inquiry = ["contacts", "bookings"].includes(moduleKey);
  async function mutate(body: unknown) {
    const response = await fetch("/api/admin/" + moduleKey, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    const refreshed = await fetch("/api/admin/" + moduleKey, {
      cache: "no-store",
    });
    if (!refreshed.ok)
      throw new Error("Saved, but unable to reload. Refresh this page.");
    setRows((await refreshed.json()).rows);
    router.refresh();
  }
  function openRecordDialog() {
    const opened = openOverlay({ id: editorOverlayId, priority: "modal", requestClose: () => !dirtyRef.current || window.confirm("Discard your unsaved changes?"), onClose: () => { if (dialog.current?.open) dialog.current.close(); setEditing(null); setPreview(null); setError(""); setDirty(false); dirtyRef.current = false; } });
    if (!opened) return false;
    dialog.current?.showModal();
    return true;
  }
  function closeRecordDialog() { dismissOverlay(editorOverlayId); }
  function openConfirmDialog(row: Row) {
    const opened = openOverlay({ id: confirmOverlayId, priority: "confirm", onClose: () => { if (confirm.current?.open) confirm.current.close(); setDeleting(null); } });
    if (!opened) return;
    setDeleting(row);
    confirm.current?.showModal();
  }
  function closeConfirmDialog() { dismissOverlay(confirmOverlayId); }
  function openMediaPicker(field: string) {
    setMediaPickerField(field);
    setMediaSearch("");
    setMediaPickerOpen(true);
    const parentWasOpen = Boolean(dialog.current?.open);
    if (parentWasOpen && dialog.current) {
      // Native dialog backdrops remain hit-testable even when the dialog is hidden.
      // Close it while the picker is active; the form DOM (including unsaved values)
      // stays mounted and is reopened after the picker closes.
      suspendingParentRef.current = true;
      dialog.current.close();
      dialog.current.classList.add("overlay-suspended");
    }
    const opened = openOverlay({ id: mediaOverlayId, priority: "modal", onClose: () => {
      setMediaPickerOpen(false);
      setMediaPickerField(null);
      dialog.current?.classList.remove("overlay-suspended");
      if (parentWasOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
    } }, { suspend: parentWasOpen });
    if (!opened) {
      setMediaPickerOpen(false);
      setMediaPickerField(null);
      dialog.current?.classList.remove("overlay-suspended");
      if (parentWasOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
    }
  }
  function closeMediaPicker() { dismissOverlay(mediaOverlayId); }
  function openReply(row: Row) {
    const opened = openOverlay({ id: replyOverlayId, priority: "drawer", onClose: () => setReplying(null) });
    if (opened) setReplying(row);
  }
  function closeReply() { dismissOverlay(replyOverlayId); }
  function toggleColumns() {
    if (showColumns) { dismissOverlay(columnsOverlayId); return; }
    const rect = columnButton.current?.getBoundingClientRect();
    if (rect) {
      setColumnPosition({
        top: Math.min(rect.bottom + 8, Math.max(12, window.innerHeight - 190)),
        left: Math.max(12, Math.min(rect.right - 180, window.innerWidth - 192)),
      });
    }
    const opened = openOverlay({ id: columnsOverlayId, priority: "dropdown", onClose: () => setShowColumns(false) });
    if (opened) setShowColumns(true);
  }
  function closeColumns() { dismissOverlay(columnsOverlayId); }
  function edit(row?: Row) {
    if (!openRecordDialog()) return;
    setEditing(row || { id: "" });
    setImageValues({ image: typeof row?.image === "string" ? row.image : "" });
    setToggleValues(Object.fromEntries(config.fields.filter((field) => field.type === "boolean").map((field) => [field.key, Boolean(row?.[field.key])] )));
    setDirty(false);
    dirtyRef.current = false;
    setPreview(null);
    setError("");
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const data: Record<string, unknown> = {};
    for (const field of config.fields) {
      const value = form.get(field.key);
      data[field.key] =
        field.type === "boolean"
          ? value === "on"
          : field.type === "number"
            ? Number(value)
            : field.type === "list"
              ? String(value || "")
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean)
              : field.type === "date"
                ? String(value || "")
              : String(value || "");
    }
    try {
      await mutate({
        action: editing.id ? "update" : "create",
        id: editing.id,
        data,
      });
      setDirty(false);
      dirtyRef.current = false;
      closeRecordDialog();
      setEditing(null);
      setToast(`${config.singular} saved`);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unable to save";
      setError(message);
      setToast(message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await mutate({ action: "delete", id: deleting.id });
      closeConfirmDialog();
      setToast(`${config.singular} deleted`);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Unable to delete");
    } finally {
      setBusy(false);
    }
  }
  function toggleSelected(id: string) { setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]); }
  function toggleAll() { setSelected(selected.length === shown.length ? [] : shown.map((row) => row.id)); }
  async function bulkAction(action: "delete" | "publish" | "unpublish" | "archive") {
    if (!selected.length) return;
    if (action === "delete" && !window.confirm(`Delete ${selected.length} selected ${config.label.toLowerCase()}?`)) return;
    setBusy(true);
    try {
      for (const id of selected) {
        if (action === "delete") await mutate({ action: "delete", id });
        else if (action === "archive") await mutate({ action: "bulk-status", ids: [id], status: "archived" });
        else await mutate({ action: "bulk-status", ids: [id], status: action === "publish" ? "published" : "draft" });
      }
      setSelected([]);
      setToast(`${selected.length} ${config.label.toLowerCase()} ${action === "delete" ? "deleted" : action === "unpublish" ? "unpublished" : `${action}ed`}`);
    } catch (e) { setToast(e instanceof Error ? e.message : "Bulk action failed"); }
    finally { setBusy(false); }
  }
  async function exportRows(format: "csv" | "xlsx" = "csv") {
    const source = selected.length ? rows.filter((row) => selected.includes(row.id)) : filtered;
    const headers = ["id", ...config.fields.map((field) => field.key)];
    const csv = [headers.join(","), ...source.map((row) => headers.map((key) => JSON.stringify(Array.isArray(row[key]) ? row[key].join(" | ") : String(row[key] ?? ""))).join(","))].join("\n");
    let blob: Blob; let filename: string;
    if (format === "xlsx") { const XLSX = await import("xlsx"); const worksheet = XLSX.utils.json_to_sheet(source.map((row) => Object.fromEntries(headers.map((key) => [key, Array.isArray(row[key]) ? row[key].join(" | ") : row[key] ?? ""])))); const workbook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(workbook, worksheet, moduleKey.slice(0, 31)); blob = new Blob([XLSX.write(workbook, { bookType: "xlsx", type: "array" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }); filename = `${moduleKey}-export.xlsx`; } else { blob = new Blob([csv], { type: "text/csv;charset=utf-8" }); filename = `${moduleKey}-export.csv`; }
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); URL.revokeObjectURL(link.href); setToast(`${source.length} records exported`);
  }
  async function importCsv(file?: File) {
    if (!file) return;
    let records: Record<string, unknown>[];
    if (file.name.toLowerCase().endsWith(".xlsx")) { const XLSX = await import("xlsx"); const workbook = XLSX.read(await file.arrayBuffer()); records = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[workbook.SheetNames[0]]); }
    else { const text = await file.text(); const [header, ...lines] = text.split(/\r?\n/).filter(Boolean); const keys = header.split(",").map((key) => key.trim()); records = lines.map((line) => { const values = line.match(/("(?:[^"]|"")*"|[^,]*)/g)?.filter((value) => value !== "").slice(0, keys.length) || []; return Object.fromEntries(keys.map((key, index) => [key, (values[index] || "").replace(/^"|"$/g, "").replace(/""/g, '"')])); }); }
    setBusy(true);
    try {
      for (const record of records) {
        const data: Record<string, unknown> = {}; Object.entries(record).forEach(([key, value]) => { const raw = String(value ?? ""); const field = config.fields.find((item) => item.key === key); data[key] = field?.type === "number" ? Number(raw) : field?.type === "boolean" ? raw === "true" : field?.type === "list" ? raw.split(" | ").filter(Boolean) : raw; });
        await mutate({ action: "create", data });
      }
      setToast(`${records.length} records imported`); router.refresh();
    } catch (e) { setToast(e instanceof Error ? e.message : "Import failed"); }
    finally { setBusy(false); if (importInput.current) importInput.current.value = ""; }
  }
  async function upload(input?: File | FileList | File[]) {
    const files = input instanceof File ? [input] : input ? Array.from(input) : [];
    if (!files.length) return;
    setBusy(true);
    setUploadProgress(0);
    try {
      for (const [index, file] of files.entries()) {
        const data = new FormData();
        data.set("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body: data });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        if (result.media) setMediaOptions((current) => [result.media, ...current.filter((item) => item.url !== result.media.url)]);
        setUploadProgress(Math.round(((index + 1) / files.length) * 100));
      }
      setToast(`${files.length} ${files.length === 1 ? "image" : "images"} uploaded and optimized`);
      router.refresh();
      if (moduleKey === "media") {
        const r = await fetch("/api/admin/media");
        setRows((await r.json()).rows);
      }
      const mediaResponse = await fetch("/api/admin/media", { cache: "no-store" });
      if (mediaResponse.ok) setMediaOptions([...(await mediaResponse.json()).rows || [], ...builtInMedia]);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      setUploadProgress(0);
      if (fileInput.current) fileInput.current.value = "";
    }
  }
  async function drop(target: string) {
    if (!dragged || dragged === target || search || filter !== "all") return;
    const next = [...rows];
    const from = next.findIndex((r) => r.id === dragged);
    const to = next.findIndex((r) => r.id === target);
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setRows(next);
    setDragged(null);
    try {
      await mutate({ action: "reorder", ids: next.map((r) => r.id) });
      setToast("Order updated");
    } catch (e) {
      setRows(rows);
      setToast(e instanceof Error ? e.message : "Unable to reorder");
    }
  }
  async function move(id: string, direction: number) {
    const index = rows.findIndex((r) => r.id === id);
    const other = rows[index + direction];
    if (!other) return;
    const next = [...rows];
    [next[index], next[index + direction]] = [
      next[index + direction],
      next[index],
    ];
    try {
      await mutate({ action: "reorder", ids: next.map((r) => r.id) });
      setToast("Order updated");
    } catch {
      setToast("Unable to reorder");
    }
  }
  async function sendTestEmail() {
    const recipient = window.prompt("Send test email to:", "contact@hamzamaqbool.pro");
    if (!recipient) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/email-test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipient }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setToast("Test email sent");
    } catch (error) { setToast(error instanceof Error ? error.message : "Unable to send test email"); }
    finally { setBusy(false); }
  }
  function renderField(field: Field) {
    const value = editing?.[field.key];
    const props = {
      name: field.key,
      id: "edit-" + field.key,
      defaultValue: Array.isArray(value)
        ? value.join("\n")
        : String(
            value ??
              (field.type === "status"
                ? "draft"
                : field.type === "number"
                  ? rows.length
                  : ""),
          ),
    };
    if (field.type === "boolean")
      return (
        <Toggle
          checked={toggleValues[field.key] ?? Boolean(value)}
          onChange={(next) => setToggleValues((current) => ({ ...current, [field.key]: next }))}
          name={field.key}
          label={field.label}
          ariaLabel={field.label}
        />
      );
    if (field.type === "status")
      return (
        <Toggle
          checked={(toggleValues[field.key] ?? String(value ?? "draft") === "published")}
          onChange={(next) => setToggleValues((current) => ({ ...current, [field.key]: next }))}
          name={field.key}
          hiddenValue={(toggleValues[field.key] ?? String(value ?? "draft") === "published") ? "published" : "draft"}
          label="Published"
          description="Make this record visible on the public site."
          ariaLabel="Publish this record"
        />
      );
    if (field.type === "category")
      return (
        <select {...props}>
          <option value="">Uncategorized</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      );
    if (["textarea", "list"].includes(field.type || ""))
      return <textarea {...props} rows={field.type === "list" ? 3 : 5} />;
    if (field.type === "richtext")
      return <RichEditor name={field.key} defaultValue={String(value || "")} />;
    if (field.type === "date")
      return (
        <span className="date-field">
          <input
            {...props}
            type="date"
            defaultValue={typeof value === "string" ? value.slice(0, 10) : value instanceof Date ? value.toISOString().slice(0, 10) : ""}
            aria-label={field.label}
          />
          <CalendarDays size={16} aria-hidden="true" />
        </span>
      );
    if (field.type === "image")
      return (
        <div className="image-field">
          <input
            name={field.key}
            id={props.id}
            value={imageValues[field.key] ?? String(value ?? "")}
            placeholder="Choose an image from your library"
            onChange={(e) => setImageValues((current) => ({ ...current, [field.key]: e.target.value }))}
          />
          <button type="button" className="media-picker-trigger" onClick={() => openMediaPicker(field.key)}><ImageIcon size={15} /> Choose from media library</button>
          <div className="image-field-help">
            Select an existing asset or upload a new image without leaving this form.
          </div>
          {typeof (imageValues[field.key] ?? value) === "string" && String(imageValues[field.key] ?? value).startsWith("/") && (
              <img
                src={String(imageValues[field.key] ?? value)}
                alt="Current image preview"
                onError={(event) => { if (!event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = "1"; event.currentTarget.src = "/media/portrait.webp"; } }}
              />
            )}
        </div>
      );
    return (
      <input
        {...props}
        readOnly={config.fixed && field.key === "key"}
        type={
          field.type === "number"
            ? "number"
            : field.type === "url"
              ? "url"
              : "text"
        }
        min={field.type === "number" ? 0 : undefined}
      />
    );
  }
  return (
    <>
      <div className="admin-heading">
        <div>
          <p className="admin-kicker">CONTENT LIBRARY</p>
          <h1>{config.label}</h1>
          <p>
            {rows.length} {rows.length === 1 ? "item" : "items"} · Manage your{" "}
            {config.label.toLowerCase()}.
          </p>
        </div>
        <div className="admin-heading-actions">
        {moduleKey !== "media" && !config.fixed && <button className="admin-button secondary" onClick={() => importInput.current?.click()} disabled={busy}><FileUp size={15} /> Import CSV</button>}
        <button className="admin-button secondary" onClick={() => exportRows("csv")}><Download size={15} /> CSV</button>
        <button className="admin-button secondary" onClick={() => exportRows("xlsx")}><Download size={15} /> XLSX</button>
        {moduleKey === "media" ? (
          <button
            className="admin-button"
            onClick={() => fileInput.current?.click()}
            disabled={busy}
          >
            <Upload size={16} />
            {busy ? `Uploading ${uploadProgress}%` : "Upload media"}
          </button>
        ) : (
          !config.readOnly &&
          !config.fixed && (
            <button className="admin-button" onClick={() => edit()}>
              <Plus size={17} />
              Add {config.singular.toLowerCase()}
            </button>
          )
        )}
        {moduleKey === "settings" && <button className="admin-button secondary" onClick={sendTestEmail} disabled={busy}>Send test email</button>}
        </div>
      </div>
      <input
        ref={fileInput}
        type="file"
        multiple={moduleKey === "media"}
        accept="image/png,image/jpeg,image/webp,image/avif,video/mp4,video/webm,application/pdf,application/zip,text/plain"
        hidden
        onChange={(e) => upload(e.target.files || undefined)}
      />
      <input ref={importInput} type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onChange={(e) => importCsv(e.target.files?.[0])} />
      <div className={`admin-panel content-panel module-${moduleKey}`}>
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={17} />
            <input
              aria-label="Search content"
              placeholder={`Search ${config.label.toLowerCase()}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {hasStatus && (
            <select
              aria-label="Filter by status"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              {inquiry
                ? ["new", "read", "archived"].map((v) => (
                    <option key={v}>{v}</option>
                  ))
                : ["draft", "published"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
            </select>
          )}
          <select aria-label="Sort records" value={sortKey} onChange={(e) => setSortKey(e.target.value)}><option value="updatedAt">Recently updated</option><option value="title">Title</option><option value="position">Order</option></select>
          <button ref={columnButton} className="column-toggle" onClick={toggleColumns} aria-expanded={showColumns}><SlidersHorizontal size={15} /> Columns</button>
          {showColumns && <div className="column-menu-layer" role="presentation" onClick={closeColumns}><div className="column-menu" style={{ top: columnPosition.top, left: columnPosition.left }} role="dialog" aria-label="Column visibility" onClick={(event) => event.stopPropagation()}><Toggle checked={columns.details} onChange={(checked) => setColumns((value) => ({ ...value, details: checked }))} label="Details" ariaLabel="Show details column" /><Toggle checked={columns.status} onChange={(checked) => setColumns((value) => ({ ...value, status: checked }))} label="Status" ariaLabel="Show status column" /><Toggle checked={columns.actions} onChange={(checked) => setColumns((value) => ({ ...value, actions: checked }))} label="Actions" ariaLabel="Show actions column" /></div></div>}
        </div>
        {selected.length > 0 && <div className="bulk-toolbar"><strong>{selected.length} selected</strong><button onClick={() => setSelected([])}>Clear</button>{hasStatus && <><button onClick={() => bulkAction("publish")}>Publish</button><button onClick={() => bulkAction("unpublish")}>Unpublish</button><button onClick={() => bulkAction("archive")}><Archive size={14} /> Archive</button></>}<button className="bulk-danger" onClick={() => bulkAction("delete")}><Trash2 size={14} /> Delete</button><button onClick={() => exportRows("csv")}><Download size={14} /> CSV</button><button onClick={() => exportRows("xlsx")}><Download size={14} /> XLSX</button></div>}
        {moduleKey === "media" ? (
          <div className="media-grid">
            {shown.map((row) => (
              <button
                className={`media-item ${selected.includes(row.id) ? "selected" : ""}`}
                key={row.id}
                onClick={() => {
                  setPreview(row);
                  setEditing(null);
                  openRecordDialog();
                }}
              >
                <span className={`media-select ${selected.includes(row.id) ? "is-selected" : ""}`} role="button" aria-pressed={selected.includes(row.id)} aria-label={`Select ${String(row.title)}`} onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggleSelected(row.id); }}>{selected.includes(row.id) ? <Check size={15} strokeWidth={2.5} /> : null}</span>
                {row.kind === "video" ? <video src={String(row.url)} muted /> : row.kind === "pdf" ? <div className="media-file-preview">PDF</div> : <img src={String(row.url)} alt={String(row.alt || row.title)} onError={(event) => { if (!event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = "1"; event.currentTarget.src = "/media/portrait.webp"; } }} />}
                <strong>{String(row.title)}</strong>
                <small>{Math.round(Number(row.size) / 1024)} KB · {String(row.kind || "image")}</small>
              </button>
            ))}
            <button
              className="upload-tile"
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                upload(e.dataTransfer.files);
              }}
            >
              <Upload size={26} />
              <span>Upload or drop an image</span>
              <small>PNG, JPEG, WebP, AVIF · up to 10 MB</small>
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="content-table">
              <thead>
                <tr>
                  <th className="select-cell"><button className={selected.length === shown.length && shown.length > 0 ? "is-selected" : ""} aria-pressed={selected.length === shown.length && shown.length > 0} aria-label="Select all records" onClick={toggleAll}>{selected.length === shown.length && shown.length > 0 ? <Check size={15} strokeWidth={2.5} /> : null}</button></th>
                  {ordered && <th aria-label="Order" />}
                  <th>{inquiry ? "From" : config.singular}</th>
                  {columns.details && <th>
                    {inquiry
                      ? "Message"
                      : moduleKey === "settings" || moduleKey === "seo"
                        ? "Value"
                        : "Details"}
                  </th>}
                  {hasStatus && columns.status && <th>Status</th>}
                  {columns.actions && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {shown.map((row) => (
                  <tr
                    key={row.id}
                    draggable={ordered && !search && filter === "all"}
                    onDragStart={() => setDragged(row.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => drop(row.id)}
                  >
                    <td className="select-cell"><button className={selected.includes(row.id) ? "is-selected" : ""} aria-pressed={selected.includes(row.id)} aria-label={`Select ${String(row.title || row.name || row.question || row.key)}`} onClick={() => toggleSelected(row.id)}>{selected.includes(row.id) ? <Check size={15} strokeWidth={2.5} /> : null}</button></td>
                    {ordered && (
                      <td className="drag-cell">
                        <GripVertical size={16} />
                        <button
                          title="Move up"
                          aria-label={`Move ${String(row.title || row.question)} up`}
                          onClick={() => move(row.id, -1)}
                        >
                          ↑
                        </button>
                        <button
                          title="Move down"
                          aria-label={`Move ${String(row.title || row.question)} down`}
                          onClick={() => move(row.id, 1)}
                        >
                          ↓
                        </button>
                      </td>
                    )}
                    <td>
                      <div className="record-title">
                        {typeof row.image === "string" && row.image && (
                          <img src={row.image} alt="" onError={(event) => { if (!event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = "1"; event.currentTarget.src = "/media/portrait.webp"; } }} />
                        )}
                        <div>
                          <strong>
                            {String(
                              row.title ||
                                row.name ||
                                row.question ||
                                row.key ||
                                "Untitled",
                            )}
                          </strong>
                          <small>
                            {String(row.slug || row.email || row.role || "")}
                          </small>
                        </div>
                      </div>
                    </td>
                    {columns.details && <td className="record-description">
                      {String(
                        row.description ||
                          row.body ||
                          row.answer ||
                          row.quote ||
                          row.value ||
                          row.message ||
                          row.url ||
                          "—",
                      )}
                    </td>}
                    {hasStatus && columns.status && (
                      <td>
                        <span className={`status-badge ${row.status}`}>
                          {String(row.status)}
                        </span>
                      </td>
                    )}
                    {columns.actions && <td>
                      <div className="row-actions">
                        <button aria-label={`View ${String(row.title || row.name || row.question || row.key)}`} onClick={() => { if (!openRecordDialog()) return; setPreview(row); setEditing(null); }}><Eye size={16} /></button>
                        {inquiry && <button aria-label={`Reply to ${String(row.name || row.email)}`} title="Reply" onClick={() => openReply(row)}>↩</button>}
                        <button
                          aria-label={`Edit ${String(row.title || row.name || row.question || row.key)}`}
                          onClick={() => edit(row)}
                        >
                          <Pencil size={16} />
                        </button>
                        {!config.fixed && <button aria-label={`Duplicate ${String(row.title || row.name || row.question || row.key)}`} onClick={() => { const copy = { ...row, id: "", title: row.title ? `${String(row.title)} (Copy)` : row.title }; edit(copy); }}><Copy size={16} /></button>}
                        {!config.fixed && !inquiry && (
                          <button
                            aria-label={`Delete ${String(row.title || row.name || row.question)}`}
                            onClick={() => {
                              openConfirmDialog(row);
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!shown.length && moduleKey !== "media" && (
          <div className="empty-state">
            <Search size={28} />
            <h3>{search ? "No matching content" : "A fresh canvas."}</h3>
            <p>
              {search
                ? "Try a different search."
                : "Add your first item to get started."}
            </p>
          </div>
        )}
        <div className="table-pagination">
          <span>
            {filtered.length
              ? `${(page - 1) * 8 + 1}–${Math.min(page * 8, filtered.length)} of ${filtered.length}`
              : "0 items"}
          </span>
          <div>
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>
            <span>
              {page} / {pages}
            </span>
            <button
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {ordered && (
        <p className="ordering-help">
          Drag rows or use the order controls to change their order on the
          website.
        </p>
      )}
      <AnimatePresence>
        {mediaPickerOpen && (
          <motion.div className="media-picker-overlay" role="dialog" aria-modal="true" aria-label="Choose media" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeMediaPicker}>
            <motion.div className="media-picker-modal" initial={{ opacity: 0, scale: .96, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .96, y: 18 }} transition={{ type: "spring", stiffness: 360, damping: 28 }} onClick={(event) => event.stopPropagation()}>
              <div className="media-picker-head"><div><p className="admin-kicker">MEDIA LIBRARY</p><h2>Choose an image</h2></div><button type="button" aria-label="Close media picker" onClick={closeMediaPicker}><X size={20} /></button></div>
              <div className="media-picker-toolbar"><div className="table-search"><Search size={16} /><input autoFocus value={mediaSearch} onChange={(event) => setMediaSearch(event.target.value)} placeholder="Search images…" /></div><button type="button" className="admin-button" onClick={() => pickerInput.current?.click()}><Upload size={15} /> Upload image</button></div>
              <div className="media-picker-grid">
                {mediaOptions.filter((item) => (!item.kind || item.kind === "image") && `${item.title} ${item.url}`.toLowerCase().includes(mediaSearch.toLowerCase())).map((item) => <button type="button" className="media-picker-card" key={item.url} onClick={() => { if (mediaPickerField) setImageValues((current) => ({ ...current, [mediaPickerField]: item.url })); closeMediaPicker(); }}><img src={item.url} alt={item.title} onError={(event) => { if (!event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = "1"; event.currentTarget.src = "/media/portrait.webp"; } }} /><strong>{item.title}</strong><small>{item.url}</small></button>)}
                {!mediaOptions.length && <div className="media-picker-empty"><ImageIcon size={22} /><p>No media yet. Upload an image to get started.</p></div>}
              </div>
              <input ref={pickerInput} type="file" accept="image/png,image/jpeg,image/webp,image/avif" hidden onChange={(event) => { upload(event.target.files?.[0]); }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <dialog
        ref={dialog}
        className="admin-dialog"
        aria-modal="true"
        aria-labelledby={`record-dialog-title-${moduleKey}`}
        onClick={(event) => { if (event.target === event.currentTarget) closeRecordDialog(); }}
        onCancel={(event) => { event.preventDefault(); closeRecordDialog(); }}
        onClose={() => {
          if (suspendingParentRef.current) {
            // Consume the close event generated by intentional suspension.
            suspendingParentRef.current = false;
            return;
          }
          releaseOverlay(editorOverlayId);
          setEditing(null);
          setPreview(null);
          setError("");
          setDirty(false);
          dirtyRef.current = false;
        }}
      >
        <div className="dialog-header">
          <h2 id={`record-dialog-title-${moduleKey}`}>
            {inquiry && preview
              ? "Contact message"
              : moduleKey === "media"
              ? "Image details"
              : `${editing?.id ? "Edit" : "New"} ${config.singular.toLowerCase()}`}
          </h2>
          <button
            aria-label="Close dialog"
            onClick={closeRecordDialog}
          >
            <X size={22} />
          </button>
        </div>
        {inquiry && preview ? (
          <div className="contact-detail">
            <div className="contact-detail-hero">
              <div className="contact-detail-avatar">{String(preview.name || preview.email || "?").slice(0, 1).toUpperCase()}</div>
              <div className="contact-detail-person"><h3>{String(preview.name || "Website visitor")}</h3><a href={`mailto:${String(preview.email || "")}`}>{String(preview.email || "No email supplied")}</a><small>{preview.createdAt ? new Date(String(preview.createdAt)).toLocaleString() : "Recent submission"}</small></div>
              <span className={`status-badge ${String(preview.status || "new")}`}>{String(preview.status || "new")}</span>
            </div>
            <div className="contact-detail-grid">
              <section className="contact-message-card"><p className="card-kicker">MESSAGE</p><p className="contact-message-copy">{String(preview.message || "No message content was provided.")}</p></section>
              <aside className="contact-detail-side"><div><span>Spam score</span><strong>{String(preview.spamScore ?? "0")}</strong></div><div><span>Source</span><strong>{String(preview.source || "Portfolio form")}</strong></div><div><span>Reply status</span><strong>{String(preview.replyStatus || "Awaiting reply")}</strong></div></aside>
            </div>
            <div className="contact-detail-actions"><button className="studio-ghost-button" onClick={closeRecordDialog}>Close</button><button className="studio-ghost-button" onClick={async () => { try { await mutate({ action: "update", id: preview.id, data: { ...preview, status: "read" } }); setPreview((old) => old ? { ...old, status: "read" } : old); setToast("Message marked as read"); } catch (error) { setToast(error instanceof Error ? error.message : "Unable to update message"); } }}><Check size={14} /> Mark as read</button><button className="studio-primary-button" onClick={() => { closeRecordDialog(); openReply(preview); }}>Reply to message</button></div>
          </div>
        ) : moduleKey === "media" && preview ? (
          <div className="media-preview">
            <img src={String(preview.url)} alt={String(preview.title)} />
            <p>{String(preview.title)}</p>
            <label>
              Image path
              <input
                value={String(preview.url)}
                readOnly
                onFocus={(e) => e.target.select()}
              />
            </label>
            <button
              className="admin-button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(String(preview.url));
                  setToast("Image path copied");
                } catch {
                  setToast("Select and copy the image path above");
                }
              }}
            >
              Copy image path
            </button>
          </div>
        ) : (
          editing && (
            <form
              onSubmit={save}
              onChange={() => { setDirty(true); dirtyRef.current = true; }}
              key={editing.id || "new"}
              className="editor-form"
            >
              {config.fields.map((field) => (
                <div className="field" key={field.key}>
                  <label htmlFor={"edit-" + field.key}>{field.label}</label>
                  {inquiry && field.key !== "status" ? (
                    <p className="read-only-value">
                      {String(editing[field.key])}
                    </p>
                  ) : inquiry ? (
                    <select
                      id="edit-status"
                      name="status"
                      defaultValue={String(editing.status)}
                    >
                      <option>new</option>
                      <option>read</option>
                      <option>archived</option>
                    </select>
                  ) : (
                    renderField(field)
                  )}
                </div>
              ))}
              {error && (
                <p className="form-message error" role="alert">
                  {error}
                </p>
              )}
              <div className="dialog-footer">
                <button
                  type="button"
                  className="admin-button secondary"
                  onClick={closeRecordDialog}
                >
                  Cancel
                </button>
                <button className="admin-button" disabled={busy}>
                  <Check size={16} />
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          )
        )}
      </dialog>
      <dialog ref={confirm} className="admin-dialog confirm-dialog" aria-modal="true" aria-labelledby={`confirm-dialog-title-${moduleKey}`} onClick={(event) => { if (event.target === event.currentTarget) closeConfirmDialog(); }}>
        <div className="dialog-header">
          <h2 id={`confirm-dialog-title-${moduleKey}`}>Delete this {config.singular.toLowerCase()}?</h2>
        </div>
        <p>
          This removes the record from your portfolio. This action cannot be
          undone.
        </p>
        <div className="dialog-footer">
          <button
            className="admin-button secondary"
            onClick={closeConfirmDialog}
          >
            Keep it
          </button>
          <button
            className="admin-button danger"
            disabled={busy}
            onClick={remove}
          >
            {busy ? "Deleting…" : "Delete"}
          </button>
        </div>
      </dialog>
      {toast && (
        <div className={`admin-toast ${/unable|error|failed|invalid|denied|cannot|required|already/i.test(toast) ? "error" : "success"}`} role="status">
          {/unable|error|failed|invalid|denied|cannot|required|already/i.test(toast) ? <AlertCircle size={17} /> : <Check size={17} />}
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={15} />
          </button>
        </div>
      )}
      <ContactReply inquiry={replying} onClose={closeReply} onToast={setToast} />
    </>
  );
}
