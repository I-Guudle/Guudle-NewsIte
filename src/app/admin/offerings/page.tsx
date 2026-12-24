import { saveOfferingAction } from "@/features/offerings/actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function OfferingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  if (!can(user.role, "catalog:write", user.accessRole)) notFound();
  const alerts = await readAlerts(searchParams);
  const offerings = await db.solutionOffering.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageTitle title="Solution pricing" text="Subscription prices stay on Plans. Usage allowance and overage are blank until you save them. Custom work stays on quotation." />
      <Alerts {...alerts} />
      {offerings.length === 0 ? <p className="text-sm text-slate-600">No offerings are stored yet. Run the database seed to load the 14 solution categories.</p> : null}
      <div className="space-y-4">
        {offerings.map((offering) => (
          <form key={offering.id} action={saveOfferingAction} className="card grid gap-3 md:grid-cols-3">
            <input type="hidden" name="id" value={offering.id} />
            <div className="md:col-span-3"><h2 className="font-bold">{offering.name}</h2></div>
            <label><span className="label">Name</span><input className="field" name="name" defaultValue={offering.name} required /></label>
            <label><span className="label">Approach</span>
              <select className="field" name="approach" defaultValue={offering.approach}>
                <option value="SUBSCRIPTION">Subscription</option>
                <option value="USAGE">Usage</option>
                <option value="CUSTOM">Custom quote</option>
              </select>
            </label>
            <label><span className="label">Published</span>
              <select className="field" name="published" defaultValue={offering.published ? "true" : "false"}>
                <option value="true">Published</option>
                <option value="false">Hidden</option>
              </select>
            </label>
            <label className="md:col-span-3"><span className="label">Summary</span><input className="field" name="summary" defaultValue={offering.summary} required /></label>
            <label><span className="label">Page path</span><input className="field" name="href" defaultValue={offering.href} required /></label>
            <label><span className="label">Linked plan slug</span><input className="field" name="planSlug" defaultValue={offering.planSlug ?? ""} /></label>
            <label><span className="label">Sort</span><input className="field" name="sortOrder" defaultValue={offering.sortOrder} /></label>
            <label><span className="label">Included allowance</span><input className="field" name="allowance" defaultValue={offering.allowance ?? ""} /></label>
            <label><span className="label">Allowance unit</span><input className="field" name="allowanceUnit" defaultValue={offering.allowanceUnit ?? ""} /></label>
            <label><span className="label">Overage amount</span><input className="field" name="overageAmount" defaultValue={offering.overageAmount?.toString() ?? ""} /></label>
            <label><span className="label">Currency</span><input className="field" name="currency" defaultValue={offering.currency} /></label>
            <label className="md:col-span-2"><span className="label">Billing rule</span><input className="field" name="billingRule" defaultValue={offering.billingRule ?? ""} /></label>
            <label className="md:col-span-3"><span className="label">Features, one per line</span><textarea className="field" name="features" defaultValue={offering.features.join("\n")} /></label>
            <button className="btn-primary" type="submit">Save offering</button>
          </form>
        ))}
      </div>
    </div>
  );
}
