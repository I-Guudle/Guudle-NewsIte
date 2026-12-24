import Link from "next/link";
import { listHtmlPages } from "@/lib/utilities/legacy";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Portfolio",
  description: "Case studies published on the GUUDLE website.",
};

export default async function PortfolioPage() {
  const studies = await listHtmlPages("case-studies");
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Portfolio and case studies</h1>
      <p className="mt-3 max-w-2xl text-slate-600">These are the case studies already published on the classic website. Open a project for its published title and description.</p>
      <Link href="/pages/our-work.html" className="btn-navy mt-6">Open the classic portfolio</Link>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {studies.map((page) => {
          const slug = page.href.split("/").pop()?.replace(/\.html$/, "") ?? "";
          return (
            <li key={page.href}>
              <Link className="card block font-semibold hover:text-aqua" href={`/portfolio/${slug}`}>{page.title}</Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
