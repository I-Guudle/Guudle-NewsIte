import { billingPortalAction } from "@/features/support/portal-actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";
import { stripeStatus } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function PaymentMethodsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const stripe = stripeStatus();
  const linked = await db.subscription.findFirst({
    where: { organizationId: user.organizationId, stripeCustomerId: { not: null } },
    select: { id: true },
  });
  return (
    <div>
      <PageTitle title="Payment Methods" text="Cards are managed in Stripe. GUUDLE does not store card numbers." />
      <Alerts {...alerts} />
      {!stripe.checkout ? <p className="mb-4 text-sm text-amber-800">STRIPE_SECRET_KEY is not set, so payment methods cannot be added.</p> : null}
      {stripe.checkout && !linked ? <p className="mb-4 text-sm text-amber-800">This organization has no Stripe customer yet. A card can be added after the first Stripe checkout.</p> : null}
      <form action={billingPortalAction}>
        <button className="btn-primary" type="submit">Manage cards in Stripe</button>
      </form>
    </div>
  );
}
