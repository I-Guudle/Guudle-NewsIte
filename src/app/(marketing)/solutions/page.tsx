import Link from "next/link";
import { listHtmlPages } from "@/lib/utilities/legacy";

export const dynamic = "force-dynamic";
export const metadata = { title: "Solutions", description: "Industry pages published on the GUUDLE website." };

export default async function IndustriesPage() {
  const pages = await listHtmlPages("industries");
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Solutions</h1>
      <p className="mt-3 text-slate-600">Industry pages from the existing site. Each link opens the published HTML page.</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {pages.map((page) => (
          <li key={page.href}><Link className="card block font-semibold hover:text-aqua" href={page.href}>{page.title}</Link></li>
        ))}
      </ul>
      <p className="mt-6 text-sm"><Link className="font-semibold text-aqua" href="/pages/industries.html">Open the full industries page</Link></p>
    </div>
  );
}
