import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveDemo } from "@/lib/catalog/demo-registry";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ApplicationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const application = await db.catalogueApplication.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!application) notFound();
  const plans = await db.plan.findMany({ where: { visibility: "PUBLISHED", entitlements: { has: application.entitlementKey } }, orderBy: { priceMonthly: "asc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua">{application.category}</p>
      <h1 className="mt-3 text-4xl font-extrabold text-navy">{application.name}</h1>
      <p className="mt-4 text-slate-600">{application.description}</p>
      <ul className="mt-6 space-y-2 text-sm text-slate-700">
        {application.features.map((feature) => <li key={feature}>{feature}</li>)}
      </ul>
      <p className="mt-6 text-sm text-slate-600">Trial length follows the published plan. The catalogue default is {application.trialDays} days, counted as {application.trialDays * 24} hours from the server start time. No payment method is required unless a later billing policy says so.</p>
      {plans.length ? <p className="mt-2 text-sm text-slate-600">Included in: {plans.map((plan) => plan.name).join(", ")}.</p> : <p className="mt-2 text-sm text-slate-600">No published plan currently includes this application. Request a quote for a custom arrangement.</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        {application.demoAvailable && application.demoAccess !== "DISABLED" && !application.maintenance && resolveDemo(application.slug)?.enabled ? <Link className="btn-navy" href={resolveDemo(application.slug)!.demoPath}>Try Interactive Demo</Link> : <p className="text-sm text-slate-600">{application.maintenance ? "This application is under maintenance." : "The interactive demo is turned off. You can still review pricing or request a quote."}</p>}
        {application.trialAvailable ? <Link className="btn-primary" href={`/trial/${application.slug}`}>Start 7-Day Free Trial</Link> : null}
        <Link className="btn-ghost" href="/pricing">View Pricing</Link>
        <Link className="btn-ghost" href="/request-a-quote">Request a Quote</Link>
      </div>
    </div>
  );
}
