import Link from "next/link";
import { notFound } from "next/navigation";
import { readHtmlMeta } from "@/lib/utilities/legacy";

export const dynamic = "force-dynamic";

const SLUG = /^[a-z0-9-]+$/;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SLUG.test(slug)) return { title: "Project" };
  const meta = await readHtmlMeta(`pages/portfolio/${slug}.html`) || await readHtmlMeta(`pages/case-studies/${slug}.html`);
  return { title: meta?.title || "Project", description: meta?.description || undefined };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SLUG.test(slug)) notFound();
  const portfolioMeta = await readHtmlMeta(`pages/portfolio/${slug}.html`);
  const meta = portfolioMeta || await readHtmlMeta(`pages/case-studies/${slug}.html`);
  if (!meta) notFound();
  const classicHref = portfolioMeta ? `/pages/portfolio/${slug}.html` : `/pages/case-studies/${slug}.html`;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-aqua">Portfolio</p>
      <h1 className="mt-3 text-3xl font-extrabold text-navy">{meta.title}</h1>
      {meta.description ? <p className="mt-4 text-slate-700">{meta.description}</p> : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-navy" href={classicHref}>Open the full case study</Link>
        <Link className="btn border border-slate-300" href="/portfolio">All projects</Link>
      </div>
    </div>
  );
}
