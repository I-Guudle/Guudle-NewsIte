import Link from "next/link";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";
import { listHtmlPages } from "@/lib/utilities/legacy";
import { featuredServices } from "@/lib/utilities/marketing-services";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Services",
  description: "GUUDLE service pages drawn from the published website and the service catalog stored in the database.",
};

export default async function ServicesPage() {
  const pages = await listHtmlPages("services");
  const featuredFiles = new Set(featuredServices.map((service) => service.file.split("/").pop()));
  let offerings: { id: string; name: string; description: string; pricingModel: string; monthlyPrice: { toString(): string } | null }[] = [];
  try {
    offerings = await db.serviceOffering.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  } catch {
    offerings = [];
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Services</h1>
      <p className="mt-3 max-w-2xl text-slate-600">Each featured service uses the title and description already published on the classic website. Catalog prices below come from the database when a record exists.</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {featuredServices.map((service) => (
          <li key={service.slug} className="card">
            <Link href={`/services/${service.slug}`} className="font-semibold text-navy hover:text-aqua">{service.title}</Link>
          </li>
        ))}
      </ul>
      {offerings.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-navy">Catalog services</h2>
          <ul className="mt-4 space-y-2">
            {offerings.map((service) => (
              <li key={service.id} className="card">
                <strong>{service.name}</strong>
                <p className="mt-1 text-sm text-slate-600">{service.description}</p>
                <p className="mt-2 text-sm font-semibold">{service.pricingModel === "RECURRING" && service.monthlyPrice ? `${formatMoney(moneyToCents(service.monthlyPrice.toString()))} / month` : <Link className="text-aqua" href="/request-a-quote">Request a Quote</Link>}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-navy">All published service pages</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pages.filter((page) => !featuredFiles.has(page.href.split("/").pop() ?? "")).map((page) => (
            <li key={page.href} className="card">
              <Link href={page.href} className="font-semibold text-navy hover:text-aqua">{page.title}</Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-primary" href="/services/custom-software-development">Custom software development</Link>
        <Link className="btn-navy" href="/services/custom-saas-development">Custom SaaS development</Link>
        <Link className="btn-ghost" href="/request-a-quote">Request a Quote</Link>
        <Link className="btn-ghost" href="/book-a-consultation">Book a Consultation</Link>
      </div>
    </div>
  );
}
