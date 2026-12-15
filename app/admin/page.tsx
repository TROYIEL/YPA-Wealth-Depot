"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  BadgePercent,
  Check,
  ChevronDown,
  FileText,
  ImagePlus,
  LoaderCircle,
  LogOut,
  Newspaper,
  Megaphone,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";

type Kind = "news" | "event" | "offer" | "ad" | "staff";
type AdminRole = "super_admin" | "content_manager" | "media_manager";
type ContentItem = {
  $id: string;
  $updatedAt?: string;
  kind: Kind;
  title: string;
  summary?: string;
  body?: string;
  imageId?: string;
  eventDate?: string;
  location?: string;
  role?: string;
  email?: string;
  url?: string;
  published: boolean;
};
type MediaItem = { $id: string; name: string; mimeType: string; url: string; $createdAt?: string };
type Section = Kind | "media";

const sections: { id: Section; label: string; icon: typeof Newspaper }[] = [
  { id: "news", label: "News & stories", icon: Newspaper },
  { id: "event", label: "Events", icon: CalendarDays },
  { id: "offer", label: "Offers", icon: BadgePercent },
  { id: "ad", label: "Website ads", icon: Megaphone },
  { id: "staff", label: "Staff directory", icon: Users },
  { id: "media", label: "Media library", icon: ImagePlus },
];

const blankForm = { title: "", summary: "", body: "", imageId: "", eventDate: "", location: "", role: "", email: "", url: "", published: false };
const websiteUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || "/";

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export default function AdminDashboard() {
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [checking, setChecking] = useState(true);
  const [activeSection, setActiveSection] = useState<Section>("news");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [form, setForm] = useState(blankForm);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const loadContent = useCallback(async () => {
    const result = await api<{ items: ContentItem[] }>("/api/admin/content");
    setItems(result.items);
  }, []);
  const loadMedia = useCallback(async () => {
    const result = await api<{ items: MediaItem[] }>("/api/admin/media");
    setMedia(result.items);
  }, []);

  useEffect(() => {
    api<{ configured: boolean; authenticated: boolean; role?: AdminRole }>("/api/admin/session")
      .then((result) => {
        setConfigured(result.configured);
        setAuthenticated(result.authenticated);
        if (result.role) setAdminRole(result.role);
        if (result.role === "media_manager") setActiveSection("media");
        if (result.authenticated) return result.role === "media_manager" ? loadMedia() : result.role === "content_manager" ? loadContent() : Promise.all([loadContent(), loadMedia()]);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Could not connect to admin."))
      .finally(() => setChecking(false));
  }, [loadContent, loadMedia]);

  const visibleItems = useMemo(() => items
    .filter((item) => item.kind === activeSection)
    .filter((item) => `${item.title} ${item.summary || ""} ${item.role || ""}`.toLowerCase().includes(query.toLowerCase())), [items, activeSection, query]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const session = await api<{ role: AdminRole }>("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      setAuthenticated(true);
      setAdminRole(session.role);
      setActiveSection(session.role === "media_manager" ? "media" : "news");
      if (session.role === "media_manager") await loadMedia();
      else if (session.role === "content_manager") await loadContent();
      else await Promise.all([loadContent(), loadMedia()]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not sign in."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await api("/api/admin/logout", { method: "POST" });
    setAuthenticated(false); setAdminRole(null); setItems([]); setMedia([]);
  }

  function openEditor(item?: ContentItem) {
    setEditing(item || null);
    setForm(item ? {
      title: item.title || "", summary: item.summary || "", body: item.body || "", imageId: item.imageId || "",
      eventDate: item.eventDate || "", location: item.location || "", role: item.role || "", email: item.email || "", url: item.url || "", published: !!item.published,
    } : blankForm);
    setError(""); setNotice(""); setModalOpen(true);
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const data = { ...form, kind: activeSection };
      await api(editing ? `/api/admin/content/${editing.$id}` : "/api/admin/content", {
        method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
      });
      await loadContent(); setModalOpen(false); setNotice(editing ? "Changes saved." : "Content created.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save content."); }
    finally { setBusy(false); }
  }

  async function deleteContent(item: ContentItem) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    try { await api(`/api/admin/content/${item.$id}`, { method: "DELETE" }); await loadContent(); setNotice("Content deleted."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete content."); }
  }

  async function uploadMedia(file?: File) {
    if (!file) return;
    setBusy(true); setError("");
    const data = new FormData(); data.set("file", file);
    try { await api("/api/admin/media", { method: "POST", body: data }); await loadMedia(); setNotice("Image uploaded."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not upload image."); }
    finally { setBusy(false); }
  }

  async function deleteMedia(image: MediaItem) {
    if (!window.confirm(`Delete “${image.name}”? This image may be used by published content.`)) return;
    try { await api(`/api/admin/media/${image.$id}`, { method: "DELETE" }); await loadMedia(); setNotice("Image deleted."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete image."); }
  }

  if (checking) return <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sky-300"><LoaderCircle className="animate-spin" /></div>;

  if (!authenticated) return (
    <div data-admin-dashboard className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_#164e63,_#071426_55%)] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-2xl sm:p-10">
        <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-700"><ShieldCheck size={28} /></div>
        <p className="text-sm font-bold uppercase tracking-[.2em] text-sky-700">YPA Wealth Depot</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Content studio</h1>
        <p className="mt-3 leading-6 text-slate-500">Sign in to manage your website’s stories, events, team and images.</p>
        {!configured && <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Admin sign-in is not configured yet. Set <code>CMS_ADMIN_USERS</code> (or the single-admin email and password) and <code>CMS_SESSION_SECRET</code> in your server environment.</div>}
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={signIn} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Admin email<input required type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100" /></label>
          <label className="block text-sm font-semibold text-slate-700">Password<input required type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100" /></label>
          <button disabled={busy || !configured} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50">{busy && <LoaderCircle className="animate-spin" size={18} />} Sign in securely</button>
        </form>
        <Link href={websiteUrl} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-sky-700">Return to website <ArrowUpRight size={15} /></Link>
      </div>
    </div>
  );

  const allowedSections = sections.filter(({ id }) => adminRole === "super_admin" || (adminRole === "media_manager" ? id === "media" : id !== "media"));
  const activeMeta = sections.find((section) => section.id === activeSection)!;
  const ActiveIcon = activeMeta.icon;
  const publishedCount = items.filter((item) => item.published).length;

  return (
    <div data-admin-dashboard className="min-h-screen bg-[#f4f7fb] text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-72 shrink-0 flex-col bg-[#0b1930] px-5 py-7 text-white lg:flex">
          <Link href="/" className="flex items-center gap-3 px-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-400 font-black text-slate-950">Y</span>
            <span><span className="block font-bold">YPA Content</span><span className="text-xs text-slate-400">Website studio</span></span>
          </Link>
          <div className="mt-12 px-3 text-[11px] font-bold uppercase tracking-[.2em] text-slate-500">Workspace</div>
          <nav className="mt-3 space-y-1">
            {allowedSections.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setActiveSection(id); setError(""); setNotice(""); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${activeSection === id ? "bg-sky-400 text-slate-950 shadow-lg shadow-sky-950/30" : "text-slate-300 hover:bg-white/8 hover:text-white"}`}><Icon size={19} />{label}{id === "media" && <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs">{media.length}</span>}</button>)}
          </nav>
          <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4"><div className="flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Admin session</div><p className="mt-2 text-xs leading-5 text-slate-400">Your changes are saved to the website content database.</p><button onClick={signOut} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white"><LogOut size={16} /> Sign out</button></div>
        </aside>

        <section className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-9">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-sm font-medium text-slate-500">YPA Wealth Depot / Admin · {adminRole?.replaceAll("_", " ")}</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Content studio</h1></div>
            <div className="flex items-center gap-2"><Link href={websiteUrl} target="_blank" className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-sky-300 sm:flex">View website <ArrowUpRight size={16} /></Link><button onClick={signOut} aria-label="Sign out" className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 lg:hidden"><LogOut size={18} /></button></div>
          </header>

          <nav className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="Dashboard sections">
            {allowedSections.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActiveSection(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${activeSection === id ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600"}`}><Icon size={16} />{label}</button>)}
          </nav>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={FileText} label="Total content" value={items.length} detail="Stories, events and team" />
            <StatCard icon={Check} label="Published" value={publishedCount} detail="Visible to the public" />
            <StatCard icon={ImagePlus} label="Media assets" value={media.length} detail="Images in your library" />
          </div>

          <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><ActiveIcon size={21} /></span><div><h2 className="text-lg font-bold">{activeMeta.label}</h2><p className="mt-0.5 text-sm text-slate-500">Create, update and publish website content.</p></div></div>
              {activeSection === "media" ? <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"><Upload size={17} /> Upload image<input type="file" accept="image/*" className="sr-only" onChange={(e) => { void uploadMedia(e.target.files?.[0]); e.currentTarget.value = ""; }} /></label> : <button onClick={() => openEditor()} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-700"><Plus size={18} /> Add {activeSection === "staff" ? "person" : activeSection}</button>}
            </div>

            {(error || notice) && <div className={`mx-5 mt-5 rounded-xl px-4 py-3 text-sm sm:mx-7 ${error ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`} role={error ? "alert" : "status"}>{error || notice}<button onClick={() => { setError(""); setNotice(""); }} className="float-right" aria-label="Dismiss"><X size={16} /></button></div>}

            {activeSection === "media" ? <div className="p-5 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-bold">Image library</h3><p className="mt-1 text-sm text-slate-500">Upload JPEG, PNG, WebP or GIF images up to 10 MB.</p></div><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">{media.length} assets</span></div>
              {media.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{media.map((image) => <article key={image.$id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="relative aspect-[4/3] bg-slate-100"><Image src={image.url} alt={image.name} fill unoptimized className="object-cover transition duration-500 group-hover:scale-105" /><button onClick={() => void deleteMedia(image)} aria-label={`Delete ${image.name}`} className="absolute right-3 top-3 rounded-lg bg-white/90 p-2 text-red-600 opacity-0 shadow transition group-hover:opacity-100"><Trash2 size={16} /></button></div><div className="p-3"><p className="truncate text-sm font-semibold">{image.name}</p><p className="mt-1 text-xs text-slate-500">{image.mimeType}</p><button onClick={() => { navigator.clipboard.writeText(image.url); setNotice("Image URL copied."); }} className="mt-3 text-xs font-bold text-sky-700 hover:underline">Copy image URL</button></div></article>)}</div> : <EmptyState icon={ImagePlus} title="Your image library is ready" detail="Upload images to use across stories, events and staff profiles." onAction={() => document.getElementById("cms-upload")?.click()} actionLabel="Upload an image" />}
              <input id="cms-upload" type="file" accept="image/*" className="hidden" onChange={(e) => { void uploadMedia(e.target.files?.[0]); e.currentTarget.value = ""; }} />
            </div> : <div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-7"><p className="text-sm text-slate-500">{visibleItems.length} {visibleItems.length === 1 ? "item" : "items"}</p><label className="relative block w-full sm:w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search content..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-sky-500" /></label></div>
              {visibleItems.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-7 py-3 font-semibold">Title / name</th><th className="px-5 py-3 font-semibold">Details</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Updated</th><th className="px-7 py-3" /></tr></thead><tbody className="divide-y divide-slate-100">{visibleItems.map((item) => <tr key={item.$id} className="transition hover:bg-slate-50/80"><td className="px-7 py-4"><div className="flex items-center gap-3">{item.imageId ? <Image src={`/api/media/${item.imageId}`} alt="" width={44} height={44} unoptimized className="h-11 w-11 rounded-xl object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">{activeSection === "staff" ? <Users size={18} /> : <FileText size={18} />}</span>}<span className="max-w-[230px] truncate font-semibold">{item.title}</span></div></td><td className="px-5 py-4 text-sm text-slate-500">{item.role || item.eventDate || item.summary || "—"}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.published ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{item.published ? "Published" : "Draft"}</span></td><td className="px-5 py-4 text-sm text-slate-500">{item.$updatedAt ? new Date(item.$updatedAt).toLocaleDateString() : "—"}</td><td className="px-7 py-4"><div className="flex justify-end gap-1"><button onClick={() => openEditor(item)} className="rounded-lg px-3 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50">Edit</button><button onClick={() => void deleteContent(item)} aria-label={`Delete ${item.title}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button></div></td></tr>)}</tbody></table></div> : <div className="px-5 py-14 sm:px-7"><EmptyState icon={activeSection === "staff" ? Users : activeSection === "event" ? CalendarDays : Newspaper} title={`No ${activeSection === "event" ? "events" : activeSection === "staff" ? "staff profiles" : "stories"} yet`} detail="Add an item and save it as a draft or publish it to the website." onAction={() => openEditor()} actionLabel={`Add ${activeSection === "staff" ? "person" : activeSection}`} /></div>}
            </div>}
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">Content Studio · Changes are stored securely in Appwrite</p>
        </section>
      </div>

      {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}><div role="dialog" aria-modal="true" aria-labelledby="cms-modal-title" className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"><div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur"><div><p className="text-xs font-bold uppercase tracking-widest text-sky-700">{activeMeta.label}</p><h2 id="cms-modal-title" className="mt-1 text-xl font-bold">{editing ? "Edit content" : "Create content"}</h2></div><button onClick={() => setModalOpen(false)} aria-label="Close editor" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"><X /></button></div>
        <form onSubmit={saveContent} className="space-y-5 p-6">
          <label className="block text-sm font-semibold">{activeSection === "staff" ? "Full name" : "Title"}<input required maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder={activeSection === "staff" ? "Staff member name" : "Write a clear, descriptive title"} /></label>
          {activeSection === "staff" ? <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold">Role<input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="e.g. Branch Manager" /></label><label className="block text-sm font-semibold">Work email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="name@ypawealthdepot.com" /></label></div> : <label className="block text-sm font-semibold">Short summary<textarea rows={2} maxLength={500} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="A short introduction for the website" /></label>}
          {activeSection === "event" && <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold">Date and time<input value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="e.g. 15 Dec 2026, 10:00 AM" /></label><label className="block text-sm font-semibold">Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="Venue or online" /></label></div>}
          {activeSection === "offer" && <label className="block text-sm font-semibold">Offer period / expiry<input value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="e.g. December 1–31, 2026" /></label>}
          {activeSection === "ad" && <label className="block text-sm font-semibold">Destination URL<input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="https://www.ypawealthdepot.com/..." /></label>}
          {activeSection === "news" && <label className="block text-sm font-semibold">Display date<input value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="e.g. 02 Dec 2026" /></label>}
          {activeSection !== "staff" && <label className="block text-sm font-semibold">Article / event details<textarea rows={5} maxLength={10000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="Add the full story or event details" /></label>}
          {activeSection === "staff" && <label className="block text-sm font-semibold">Profile summary<textarea rows={4} maxLength={10000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-sky-500" placeholder="Introduce this team member" /></label>}
          <label className="block text-sm font-semibold">Profile / cover image<select value={form.imageId} onChange={(e) => setForm({ ...form, imageId: e.target.value })} className="mt-2 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal outline-none focus:border-sky-500"><option value="">No image selected</option>{media.map((image) => <option key={image.$id} value={image.$id}>{image.name}</option>)}</select><span className="mt-2 flex items-center gap-1 text-xs font-normal text-slate-500">Upload and manage images in Media library <ChevronDown size={13} /></span></label>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="mt-1 h-4 w-4 accent-sky-600" /><span><span className="block text-sm font-bold">Publish to website</span><span className="mt-1 block text-xs text-slate-500">Drafts are only visible inside the admin dashboard.</span></span></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5"><button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50">{busy && <LoaderCircle size={17} className="animate-spin" />}{editing ? "Save changes" : "Create content"}</button></div>
        </form>
      </div></div>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail }: { icon: typeof FileText; label: string; value: number; detail: string }) {
  return <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-500">{label}</span><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><Icon size={18} /></span></div><div className="mt-4 text-3xl font-bold">{value}</div><p className="mt-1 text-xs text-slate-500">{detail}</p></div>;
}

function EmptyState({ icon: Icon, title, detail, onAction, actionLabel }: { icon: typeof Newspaper; title: string; detail: string; onAction: () => void; actionLabel: string }) {
  return <div className="mx-auto flex max-w-sm flex-col items-center text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><Icon size={25} /></span><h3 className="mt-4 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p><button onClick={onAction} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"><Plus size={16} />{actionLabel}</button></div>;
}
