import Link from "next/link";
import { PlanSwitcher, type PublicPlan } from "@/components/pricing/plan-switcher";
import { resolveDemo } from "@/lib/catalog/demo-registry";
import { experiences, modules } from "@/lib/utilities/catalog";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let plans: Awaited<ReturnType<typeof db.plan.findMany>> = [];
  let catalogue: { slug: string; name: string; description: string; demoAvailable: boolean; demoAccess: string; maintenance: boolean; trialAvailable: boolean; trialDays: number }[] = [];
  let databaseReady = true;
  try {
    plans = await db.plan.findMany({ where: { visibility: "PUBLISHED" }, orderBy: { priceMonthly: "asc" } });
    catalogue = await db.catalogueApplication.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true, description: true, demoAvailable: true, demoAccess: true, maintenance: true, trialAvailable: true, trialDays: true },
    });
  } catch {
    databaseReady = false;
  }

  return (
    <>
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-24">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua">GUUDLE SaaS platform</p>
            <h1 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight md:text-5xl">
              One platform for customers, delivery, and billing
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75">
              GUUDLE IT SOLUTIONS connects customer management, sales, projects, tasks, time, estimates, proposals, invoicing, payments, automation, and client collaboration. Explore the applications, compare published pricing, or start a free trial.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link className="btn-primary" href="/request-a-project">Start Your Project</Link>
              <Link className="btn border border-white/40 bg-transparent text-white" href="/applications">Explore Demo</Link>
              <Link className="btn border border-white/20 text-white" href="/register?interval=monthly">Start your free trial</Link>
              <Link className="btn border border-white/20 text-white" href="/pricing">View pricing</Link>
              <Link className="btn border border-white/20 text-white" href="/book-a-consultation">Book a demo</Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-1">
            {experiences.map((item) => (
              <article key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <h2 className="font-bold">{item.title}</h2>
                <p className="mt-1 text-sm text-white/70">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-extrabold text-navy">Applications in the workspace</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(databaseReady && catalogue.length ? catalogue : modules.map((item) => ({ slug: "", name: item.name, description: item.description, demoAvailable: false, demoAccess: "DISABLED", maintenance: false, trialAvailable: false, trialDays: 0 }))).map((item) => {
            const demo = item.slug && item.demoAvailable && item.demoAccess !== "DISABLED" && !item.maintenance ? resolveDemo(item.slug) : null;
            return (
            <article key={item.name} className="card">
              <h3 className="font-bold text-navy">{item.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {item.slug ? <Link className="text-sm font-semibold text-aqua" href={`/applications/${item.slug}`}>Explore</Link> : null}
                {demo?.enabled ? <Link className="text-sm font-semibold text-navy" href={demo.demoPath}>View Demo</Link> : null}
              </div>
            </article>
            );
          })}
        </div>
      </section>
      <section className="bg-slate-50 px-4 py-16" aria-labelledby="home-pricing-heading">
        <div className="mx-auto max-w-6xl">
        <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua">Our pricing plans</p>
        <h2 id="home-pricing-heading" className="mx-auto mt-2 max-w-3xl text-3xl font-extrabold text-navy md:text-4xl">Choose the Right Plan for Your Business</h2>
        <p className="mx-auto mt-3 max-w-3xl text-slate-600">Compare the published workspace plans. Switch between monthly and yearly billing to see the price, what is included, and how to get started. A yearly saving is shown only when that plan’s yearly price is lower than twelve monthly payments.</p>
        </div>
        {databaseReady && plans.length > 0 ? (
          <PlanSwitcher layout="home" plans={plans.map((plan): PublicPlan => ({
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
          }))} />
        ) : (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
            {databaseReady ? "No plans are published yet. Compare All Features opens the pricing page." : "Live pricing is unavailable until PostgreSQL is connected. Start the database, then run migrations and the seed."}
          </p>
        )}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link className="btn-ghost" href="/pricing">Compare All Features</Link>
          <Link className="text-sm font-semibold text-aqua" href="/request-a-quote">Need a Custom Solution? Request a Quote</Link>
        </div>
        </div>
      </section>
    </>
  );
}
