import Link from "next/link";
import { PlanSwitcher } from "@/components/pricing/plan-switcher";
import { listPlans } from "@/features/subscriptions/queries";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const [plans, applications] = await Promise.all([
    listPlans(),
    db.catalogueApplication.findMany({ where: { status: "PUBLISHED" }, orderBy: { sortOrder: "asc" } }),
  ]);
  const published = plans.map((plan) => ({
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    description: plan.description,
    productName: plan.productName,
    currency: plan.currency,
    monthlyCents: moneyToCents(plan.priceMonthly.toString()),
    annualCents: plan.priceAnnual ? moneyToCents(plan.priceAnnual.toString()) : null,
    setupCents: plan.setupFee ? moneyToCents(plan.setupFee.toString()) : null,
    features: plan.features,
    seatLimit: plan.seatLimit,
    storageMb: plan.storageMb,
    supportLevel: plan.supportLevel,
    trialDays: plan.trialDays,
    usageNotes: plan.usageNotes,
    cancellationPolicy: plan.cancellationPolicy,
    stripePriceId: plan.stripePriceId,
    stripeAnnualPriceId: plan.stripeAnnualPriceId,
  }));
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua">GUUDLE workspace</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight text-navy md:text-5xl">One Platform to Run Your Entire Business.</h1>
          <p className="mt-4 max-w-xl text-slate-600">Manage customers, close sales, deliver projects, track time, send proposals, automate billing and collaborate with clients — all from one connected workspace.</p>
          <p className="mt-3 max-w-xl text-sm text-slate-600">GUUDLE brings customer management, sales, project delivery, task management, time tracking, estimates, proposals, invoicing, payments, automation and client collaboration into one connected business platform. Prices below are the published plan records.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn-primary" href={published.find((plan) => plan.trialDays > 0) ? `/register?plan=${published.find((plan) => plan.trialDays > 0)?.slug}&interval=monthly` : "/applications"}>Start Your 7-Day Free Trial</Link>
            <Link className="btn-navy" href="/applications">Explore Live Demos</Link>
            <Link className="btn-ghost" href="/book-a-consultation">Book a Demo</Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-navy p-4 text-white shadow-lg" aria-hidden="true">
          <div className="flex items-center gap-2 text-xs text-white/70"><span className="h-2 w-2 rounded-full bg-aqua" /> GUUDLE workspace preview</div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[120px_1fr]">
            <div className="space-y-2 text-xs">
              {["Customers", "Pipeline", "Projects", "Invoices"].map((item) => <div key={item} className="rounded-lg bg-white/10 px-2 py-2">{item}</div>)}
            </div>
            <div className="space-y-2 rounded-2xl bg-white/10 p-3">
              <div className="h-3 w-1/2 rounded bg-white/30" />
              <div className="h-16 rounded-xl bg-white/10" />
              <div className="h-8 rounded-xl bg-aqua/40" />
            </div>
          </div>
        </div>
      </section>
      <PlanSwitcher plans={published} />
      <section className="mt-12 overflow-x-auto">
        <h2 className="text-2xl font-bold text-navy">Included applications</h2>
        <table className="mt-4 w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-3">Application</th>
              {published.map((plan) => <th key={plan.id} className="py-2 pr-3">{plan.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => (
              <tr key={application.id} className="border-b border-slate-100">
                <td className="py-2 pr-3">{application.name}</td>
                {published.map((plan) => {
                  const source = plans.find((item) => item.id === plan.id);
                  const included = source?.entitlements.includes(application.entitlementKey);
                  return <td key={plan.id} className="py-2 pr-3">{included ? "Included" : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {published.length === 0 ? <p className="mt-6 text-sm text-slate-600">No published plans are in the database yet.</p> : null}
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <article className="card">
          <h2 className="text-xl font-bold">Custom-priced project</h2>
          <p className="mt-2 text-sm text-slate-600">Websites, mobile apps, integrations, and other work priced from an estimate. A request does not start delivery.</p>
          <Link className="btn-navy mt-4 inline-flex" href="/request-a-project">Request a Project</Link>
        </article>
        <article className="card">
          <h2 className="text-xl font-bold">Custom SaaS application</h2>
          <p className="mt-2 text-sm text-slate-600">Commission a business application. The price is set in a quotation, kept separate from any later software subscription.</p>
          <Link className="btn-navy mt-4 inline-flex" href="/request-a-custom-saas">Request Custom SaaS Development</Link>
        </article>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="btn-ghost" href="/request-a-quote">Request a Quote</Link>
        <Link className="btn-ghost" href="/book-a-consultation">Book a Consultation</Link>
      </div>
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-navy">Questions</h2>
        <dl className="mt-4 space-y-4 text-sm text-slate-700">
          <div>
            <dt className="font-semibold text-navy">Does a project request start paid work?</dt>
            <dd>No. A request is stored for review. Delivery starts after a quotation, the required approvals, and any agreed deposit.</dd>
          </div>
          <div>
            <dt className="font-semibold text-navy">Are custom development prices on this page?</dt>
            <dd>No. Custom software and custom SaaS work are quoted. Published subscription prices come from the plan records above.</dd>
          </div>
          <div>
            <dt className="font-semibold text-navy">Can I cancel a subscription?</dt>
            <dd>Each published plan shows its cancellation terms. A cancellation request in the client portal stays pending until GUUDLE confirms it. Card charges do not run until Stripe is configured.</dd>
          </div>
          <div>
            <dt className="font-semibold text-navy">What happens if an invoice is overdue?</dt>
            <dd>Reminders and a grace period come first. A qualifying unpaid software subscription can be suspended after that policy is met. A project invoice does not suspend an unrelated subscription, and suspension does not delete invoices, projects, or documents.</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
