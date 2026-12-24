"use client";

import Link from "next/link";
import { useState } from "react";
import { annualSavingsCents } from "@/lib/billing/commercial";
import { formatMoney } from "@/lib/utilities/format";

export type PublicPlan = {
  id: string;
  slug: string;
  name: string;
  description: string;
  productName: string | null;
  currency: string;
  monthlyCents: number;
  annualCents: number | null;
  setupCents: number | null;
  features: string[];
  seatLimit: number | null;
  storageMb: number | null;
  supportLevel: string | null;
  trialDays: number;
  usageNotes: string | null;
  cancellationPolicy: string | null;
  stripePriceId: string | null;
  stripeAnnualPriceId: string | null;
};

function discountPercent(monthlyCents: number, savings: number | null) {
  if (!savings || monthlyCents <= 0) return 0;
  return Math.round((savings / (monthlyCents * 12)) * 100);
}

function saveLabel(plans: PublicPlan[]) {
  const percents = plans
    .map((plan) => discountPercent(plan.monthlyCents, annualSavingsCents(plan.monthlyCents, plan.annualCents)))
    .filter((value) => value > 0);
  if (!percents.length) return "";
  const max = Math.max(...percents);
  return percents.every((value) => value === percents[0]) ? `Save ${max}%` : `Save up to ${max}%`;
}

export function PlanSwitcher({ plans, layout = "page" }: { plans: PublicPlan[]; layout?: "page" | "home" }) {
  const [interval, setInterval] = useState<"MONTHLY" | "ANNUAL">("MONTHLY");
  const yearly = interval === "ANNUAL";
  const badge = saveLabel(plans);
  const trialPlan = plans.find((plan) => plan.trialDays > 0 && plan.slug !== "enterprise");
  return (
    <div>
      {layout === "home" && trialPlan ? (
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-sky-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-aqua">Free trial</p>
            <h3 className="mt-1 text-xl font-bold text-navy">Try GUUDLE Free for {trialPlan.trialDays} Days</h3>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">Registration does not start a paid subscription, and this page does not charge a card.</p>
          </div>
          <Link className="btn-primary shrink-0" href={`/register?plan=${trialPlan.slug}&interval=${yearly ? "annual" : "monthly"}`}>Start Your {trialPlan.trialDays}-Day Free Trial</Link>
        </div>
      ) : null}
      <div className="mt-8 flex flex-col items-center gap-3">
        <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={interval === "MONTHLY"} className={`rounded-full px-5 py-2 text-sm font-bold ${interval === "MONTHLY" ? "bg-navy text-white" : "text-navy"}`} onClick={() => setInterval("MONTHLY")}>Monthly</button>
          <button type="button" aria-pressed={interval === "ANNUAL"} className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold ${interval === "ANNUAL" ? "bg-navy text-white" : "text-navy"}`} onClick={() => setInterval("ANNUAL")}>
            Yearly
            {badge ? <span className={`rounded-full px-2 py-0.5 text-[0.68rem] ${interval === "ANNUAL" ? "bg-white/15 text-white" : "bg-sky-100 text-sky-800"}`}>{badge}</span> : null}
          </button>
        </div>
        <p className="text-sm font-semibold text-slate-600" role="status">{yearly ? "Showing yearly prices." : "Showing monthly prices."}</p>
      </div>
      <div className={`mt-8 grid items-stretch gap-5 sm:grid-cols-2 ${plans.length > 3 ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
        {plans.map((plan) => {
          const savings = annualSavingsCents(plan.monthlyCents, plan.annualCents);
          const percent = discountPercent(plan.monthlyCents, savings);
          const currency = plan.currency.toUpperCase();
          const amount = yearly ? plan.annualCents : plan.monthlyCents;
          const featured = plan.slug === "growth";
          const included = [
            ...plan.features,
            plan.seatLimit ? `${plan.seatLimit} seats` : "",
            plan.storageMb ? `${plan.storageMb % 1024 === 0 ? `${plan.storageMb / 1024} GB` : `${plan.storageMb} MB`} storage` : "",
            plan.supportLevel ? `${plan.supportLevel} support` : "",
          ].filter(Boolean);
          return (
            <article key={plan.id} className={`flex flex-col rounded-xl border bg-white p-6 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:border-aqua hover:shadow-lg ${featured ? "border-2 border-aqua shadow-md xl:-translate-y-3" : "border-slate-200"}`}>
              {featured ? <span className="ml-auto rounded-full bg-aqua px-2.5 py-1 text-[0.68rem] font-extrabold uppercase tracking-wide text-white">Recommended</span> : <span className="h-6" aria-hidden="true" />}
              <h2 className="mt-3 text-2xl font-extrabold text-navy">{plan.name}</h2>
              {amount == null ? (
                <p className="mt-4 text-sm text-slate-600">Yearly billing is not published for this plan.</p>
              ) : (
                <p className="mt-3 text-5xl font-extrabold tracking-tight text-aqua">{formatMoney(amount, currency)}<small className="ml-1 text-base font-semibold text-slate-500">/ {yearly ? "year" : "month"}</small></p>
              )}
              {yearly && plan.annualCents != null ? <p className="mt-2 text-sm text-slate-500">{formatMoney(Math.round(plan.annualCents / 12), currency)} each month, billed yearly</p> : null}
              {yearly && percent > 0 ? <p className="mt-1 text-sm font-bold text-aqua">Save {percent}% compared with twelve monthly payments</p> : null}
              <p className="mt-3 text-sm text-slate-600">{plan.description}</p>
              <ul className="mt-5 flex-1 space-y-2 border-t border-slate-100 pt-4 text-left text-sm text-slate-700">
                {included.map((feature) => <li key={feature} className="flex items-start gap-2"><span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs text-aqua" aria-hidden="true">✓</span><span>{feature}</span></li>)}
              </ul>
              {plan.cancellationPolicy ? <p className="mt-3 text-xs text-slate-500">{plan.cancellationPolicy}</p> : null}
              <div className="mt-6 flex flex-col gap-2">
                {plan.slug === "enterprise" ? (
                  <Link href="/book-a-consultation" className="btn-navy rounded-full">Contact sales</Link>
                ) : (
                  <Link href={`/register?plan=${plan.slug}&interval=${yearly ? "annual" : "monthly"}${plan.trialDays > 0 ? "" : "&intent=subscribe"}`} className="btn-primary rounded-full">Start now</Link>
                )}
                {plan.slug === "enterprise" && plan.trialDays > 0 ? <Link href={`/register?plan=${plan.slug}&interval=${yearly ? "annual" : "monthly"}`} className="btn-ghost rounded-full">Start {plan.trialDays}-day trial</Link> : null}
                {plan.slug !== "enterprise" ? <Link href={`/book-a-consultation?plan=${plan.slug}`} className="btn-ghost rounded-full">Book a demo</Link> : null}
                <Link href={`/pricing/${plan.slug}`} className="text-sm font-semibold text-aqua">View plan details</Link>
              </div>
              <p className="mt-3 text-xs text-slate-500">This button does not charge a card.</p>
              {(yearly ? !plan.stripeAnnualPriceId : !plan.stripePriceId) ? <p className="mt-2 text-xs text-slate-500">No Stripe price id is stored for this billing period yet.</p> : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
