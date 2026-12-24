import Link from "next/link";
import { registerAccount } from "@/features/authentication/actions";
import { Alerts } from "@/components/ui";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Start a trial" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const alerts = await readAlerts(Promise.resolve(query));
  const planSlug = typeof query.plan === "string" ? query.plan : "";
  const applicationSlug = typeof query.application === "string" ? query.application : "";
  const interval = query.interval === "annual" ? "ANNUAL" : "MONTHLY";
  const plan = planSlug ? await db.plan.findFirst({ where: { slug: planSlug, visibility: "PUBLISHED" } }) : null;
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-extrabold text-navy">{plan ? `Start ${plan.name}` : "Start a trial"}</h1>
      <p className="mt-2 text-sm text-slate-600">{plan ? `${plan.name} is stored as a ${interval === "ANNUAL" ? "yearly" : "monthly"} subscription at the published price${plan.trialDays ? `. The trial lasts ${plan.trialDays} days (${plan.trialDays * 24} hours) from the moment the server creates it` : ""}.` : "Creates a client workspace and the published starter plan when that plan exists."} No payment method is required. A card is not charged unless you later complete a configured Stripe checkout.</p>
      <Alerts {...alerts} />
      <form action={registerAccount} className="card mt-6 space-y-4">
        {plan ? <input type="hidden" name="planSlug" value={plan.slug} /> : null}
        {applicationSlug ? <input type="hidden" name="applicationSlug" value={applicationSlug} /> : null}
        <input type="hidden" name="billingInterval" value={interval} />
        <label className="block"><span className="label">Your name</span><input className="field" name="name" required minLength={2} autoComplete="name" /></label>
        <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required autoComplete="email" /></label>
        <label className="block"><span className="label">Company</span><input className="field" name="company" required minLength={2} autoComplete="organization" /></label>
        <label className="block"><span className="label">Phone</span><input className="field" name="phone" autoComplete="tel" /></label>
        <label className="block"><span className="label">Password</span><input className="field" type="password" name="password" required minLength={10} autoComplete="new-password" /></label>
        <button className="btn-primary w-full" type="submit">Create workspace</button>
      </form>
      <p className="mt-4 text-sm">Already registered? <Link className="font-semibold text-aqua" href="/login">Sign in</Link></p>
    </div>
  );
}
