import Link from "next/link";
import { notFound } from "next/navigation";
import { readHtmlMeta } from "@/lib/utilities/legacy";
import { findFeaturedService } from "@/lib/utilities/marketing-services";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = findFeaturedService(slug);
  if (!service) return { title: "Service" };
  const meta = await readHtmlMeta(service.file);
  return { title: service.title, description: meta?.description || undefined };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = findFeaturedService(slug);
  if (!service) notFound();
  const meta = await readHtmlMeta(service.file);
  if (!meta) notFound();
  const note = "note" in service ? service.note : undefined;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-aqua">Services</p>
      <h1 className="mt-3 text-3xl font-extrabold text-navy">{service.title}</h1>
      {note ? <p className="mt-4 text-sm text-slate-600">{note}</p> : null}
      <p className="mt-4 text-slate-700">{meta.description || meta.title}</p>
      <p className="mt-4 text-sm text-slate-500">Published page title: {meta.title}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-navy" href={`/${service.file}`}>Open the full service page</Link>
        <Link className="btn-primary" href="/quote">Request a quote</Link>
        <Link className="btn border border-slate-300" href="/consultation">Book a consultation</Link>
      </div>
    </div>
  );
}
