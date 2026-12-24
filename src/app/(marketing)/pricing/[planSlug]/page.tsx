import Link from "next/link";
import { notFound } from "next/navigation";
import { PlanSwitcher } from "@/components/pricing/plan-switcher";
import { listPlans } from "@/features/subscriptions/queries";
import { moneyToCents } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function PlanDetailPage({ params }: { params: Promise<{ planSlug: string }> }) {
  const { planSlug } = await params;
  const plans = await listPlans();
  const plan = plans.find((item) => item.slug === planSlug);
  if (!plan) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm text-slate-500"><Link href="/pricing" className="text-aqua">Pricing</Link></p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy">{plan.name}</h1>
      <p className="mt-3 text-slate-600">{plan.description}</p>
      <PlanSwitcher plans={[{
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
      }]} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-ghost" href="/request-a-quote">Request a Quote</Link>
        <Link className="btn-ghost" href="/book-a-consultation">Book a Consultation</Link>
      </div>
    </div>
  );
}
