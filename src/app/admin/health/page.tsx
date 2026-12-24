import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripeStatus } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  let database = "down";
  try {
    await db.$queryRaw`SELECT 1`;
    database = "up";
  } catch {
    database = "down";
  }
  const stripe = stripeStatus();
  return (
    <div>
      <PageTitle title="System health" text="Credential presence is shown as yes or no. Secret values are never displayed." />
      <ul className="space-y-3">
        <li className="card flex items-center justify-between">PostgreSQL <StatusPill value={database === "up" ? "ACTIVE" : "FAILED"} /></li>
        <li className="card flex items-center justify-between">Stripe checkout key <StatusPill value={stripe.checkout ? "ACTIVE" : "FAILED"} /></li>
        <li className="card flex items-center justify-between">Stripe webhook secret <StatusPill value={stripe.webhooks ? "ACTIVE" : "FAILED"} /></li>
      </ul>
      {!stripe.checkout || !stripe.webhooks ? <p className="mt-4 text-sm text-slate-600">Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable checkout, subscription changes in Stripe, the billing portal, and verified payment webhooks.</p> : null}
    </div>
  );
}
