import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgePercent } from "lucide-react";
import { contentImage, getPublishedContent } from "@/lib/cms/public-content";

export default async function ManagedOffersAds() {
  const [offers, ads] = await Promise.all([
    getPublishedContent("offer"),
    getPublishedContent("ad"),
  ]);
  const items = [...(offers || []), ...(ads || [])];
  if (!items.length) return null;

  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-sky-700"><BadgePercent size={17} /> Opportunities</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Offers & announcements</h2>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.$id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {item.imageId && <div className="relative h-48"><Image src={contentImage(item.imageId)} alt={item.title} fill className="object-cover" /></div>}
              <div className="p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">{item.kind === "offer" ? "Offer" : "Announcement"}{item.eventDate ? ` · ${item.eventDate}` : ""}</p>
                <h3 className="mt-2 text-xl font-bold text-slate-900">{item.title}</h3>
                {item.summary && <p className="mt-3 text-sm leading-6 text-slate-600">{item.summary}</p>}
                {item.url && <Link href={item.url} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:underline">Learn more <ArrowUpRight size={16} /></Link>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
