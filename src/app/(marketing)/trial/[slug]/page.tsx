import Link from "next/link";
import { notFound } from "next/navigation";
import { startTrialAction } from "@/features/trials/actions";
import { Alerts } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function TrialPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const application = await db.catalogueApplication.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!application || !application.trialAvailable) notFound();
  const plans = await db.plan.findMany({ where: { visibility: "PUBLISHED", trialDays: { gt: 0 }, entitlements: { has: application.entitlementKey } }, orderBy: { priceMonthly: "asc" } });
  const plan = plans[0];
  const days = plan?.trialDays ?? application.trialDays;
  const alerts = await readAlerts(searchParams);
  const session = await getSession();
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-4xl font-extrabold text-navy">Start your {days}-day {application.name} trial</h1>
      <p className="mt-4 text-slate-600">{application.description}</p>
      <div className="card mt-6 space-y-3 text-sm text-slate-700">
        <p>The trial is {days} calendar days, stored as {days * 24} hours from the server time when the trial record is created.</p>
        <p>No payment method is required. GUUDLE does not charge a card automatically when the trial ends.</p>
        <p>One trial is allowed for each email address and application. After it ends, workspace records stay available and paid applications wait for an upgrade.</p>
        {plan ? <p>This trial uses the published {plan.name} plan. Included applications follow that plan&apos;s entitlements.</p> : <p>No published plan currently offers this trial. Request a quote instead.</p>}
        <p>Email verification is part of registration. In this environment the verification link is shown when email delivery is not connected.</p>
      </div>
      <Alerts {...alerts} />
      {session?.role === "CLIENT" && plan ? (
        <form action={startTrialAction} className="mt-6">
          <input type="hidden" name="slug" value={application.slug} />
          <button className="btn-primary" type="submit">Start {days}-day free trial</button>
        </form>
      ) : plan ? (
        <Link className="btn-primary mt-6 inline-flex" href={`/register?plan=${plan.slug}&interval=monthly&application=${application.slug}`}>Create an account to start</Link>
      ) : (
        <Link className="btn-navy mt-6 inline-flex" href="/request-a-quote">Request a Quote</Link>
      )}
      <p className="mt-4 text-sm"><Link className="font-semibold text-aqua" href={`/applications/${application.slug}`}>Back to {application.name}</Link></p>
    </div>
  );
}
