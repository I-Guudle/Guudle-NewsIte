import { savePlanAction } from "@/features/commercial/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PlansPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (!can(user.role, "subscriptions:write", user.accessRole)) notFound();
  const alerts = await readAlerts(searchParams);
  const plans = await db.plan.findMany({ orderBy: { priceMonthly: "asc" } });
  return (
    <div>
      <PageTitle title="Plans" text="Catalog edits do not change the amount stored on an existing subscription. Use the subscription screen to schedule a renewal change or apply a new price explicitly." />
      <Alerts {...alerts} />
      <form action={savePlanAction} className="card mb-6 grid gap-3 md:grid-cols-3">
        <label><span className="label">Name</span><input className="field" name="name" required /></label>
        <label><span className="label">Slug</span><input className="field" name="slug" required /></label>
        <label><span className="label">Product</span><input className="field" name="productName" /></label>
        <label className="md:col-span-3"><span className="label">Description</span><input className="field" name="description" required /></label>
        <label><span className="label">Monthly price</span><input className="field" name="priceMonthly" required /></label>
        <label><span className="label">Yearly price</span><input className="field" name="priceAnnual" /></label>
        <label><span className="label">Currency</span><input className="field" name="currency" defaultValue="usd" /></label>
        <label><span className="label">Setup fee</span><input className="field" name="setupFee" /></label>
        <label><span className="label">Seats</span><input className="field" name="seatLimit" /></label>
        <label><span className="label">Storage MB</span><input className="field" name="storageMb" /></label>
        <label><span className="label">Support</span><input className="field" name="supportLevel" /></label>
        <label><span className="label">Trial days</span><input className="field" name="trialDays" defaultValue="0" /></label>
        <label><span className="label">Grace days</span><input className="field" name="graceDays" defaultValue="7" /></label>
        <label><span className="label">Tax percent</span><input className="field" name="taxPercent" defaultValue="0" /></label>
        <label><span className="label">Visibility</span><select className="field" name="visibility" defaultValue="DRAFT"><option value="DRAFT">Unpublished</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
        <label className="md:col-span-3"><span className="label">Features, one per line</span><textarea className="field" name="features" /></label>
        <label className="md:col-span-3"><span className="label">Entitlements, one application key per line</span><textarea className="field" name="entitlements" /></label>
        <label className="md:col-span-3"><span className="label">Usage limits</span><input className="field" name="usageNotes" /></label>
        <label className="md:col-span-3"><span className="label">Cancellation policy</span><input className="field" name="cancellationPolicy" /></label>
        <label><span className="label">Stripe product</span><input className="field" name="stripeProductId" /></label>
        <label><span className="label">Stripe monthly price</span><input className="field" name="stripePriceId" /></label>
        <label><span className="label">Stripe yearly price</span><input className="field" name="stripeAnnualPriceId" /></label>
        <button className="btn-primary md:col-span-3" type="submit">Add plan</button>
      </form>
      <div className="space-y-4">
        {plans.map((plan) => (
          <form key={plan.id} action={savePlanAction} className="card grid gap-3 md:grid-cols-3">
            <input type="hidden" name="id" value={plan.id} />
            <input type="hidden" name="slug" value={plan.slug} />
            <input type="hidden" name="description" value={plan.description} />
            <input type="hidden" name="features" value={plan.features.join("\n")} />
            <input type="hidden" name="currency" value={plan.currency} />
            <div className="md:col-span-3 flex items-center justify-between"><h2 className="font-bold">{plan.name}</h2><StatusPill value={plan.visibility} /></div>
            <label><span className="label">Name</span><input className="field" name="name" defaultValue={plan.name} /></label>
            <label><span className="label">Monthly</span><input className="field" name="priceMonthly" defaultValue={plan.priceMonthly.toString()} /></label>
            <label><span className="label">Yearly</span><input className="field" name="priceAnnual" defaultValue={plan.priceAnnual?.toString() ?? ""} /></label>
            <label><span className="label">Product</span><input className="field" name="productName" defaultValue={plan.productName ?? ""} /></label>
            <label><span className="label">Support</span><input className="field" name="supportLevel" defaultValue={plan.supportLevel ?? ""} /></label>
            <label><span className="label">Seats</span><input className="field" name="seatLimit" defaultValue={plan.seatLimit ?? ""} /></label>
            <label><span className="label">Grace days</span><input className="field" name="graceDays" defaultValue={plan.graceDays} /></label>
            <label><span className="label">Trial days</span><input className="field" name="trialDays" defaultValue={plan.trialDays} /></label>
            <label className="md:col-span-3"><span className="label">Entitlements</span><textarea className="field" name="entitlements" defaultValue={plan.entitlements.join("\n")} /></label>
            <label><span className="label">Visibility</span><select className="field" name="visibility" defaultValue={plan.visibility}><option value="DRAFT">Unpublished</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
            <button className="btn-ghost" type="submit">Save catalog</button>
          </form>
        ))}
      </div>
    </div>
  );
}
