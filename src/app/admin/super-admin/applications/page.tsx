import { catalogueSettingsAction } from "@/features/trials/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { resolveDemo } from "@/lib/catalog/demo-registry";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function CatalogueAdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  const applications = await db.catalogueApplication.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageTitle title="Applications" text="Catalogue, trial, and demo settings are stored here. Saving them does not change plan entitlements or a client's subscription." />
      <Alerts {...alerts} />
      <div className="space-y-4">
        {applications.map((application) => {
          const entry = resolveDemo(application.slug);
          return (
            <form key={application.id} action={catalogueSettingsAction} className="card grid gap-3 text-sm md:grid-cols-2">
              <input type="hidden" name="id" value={application.id} />
              <div className="md:col-span-2 flex items-center justify-between gap-2">
                <h2 className="font-bold">{application.name}</h2>
                <StatusPill value={application.status} />
              </div>
              <p className="md:col-span-2 text-slate-600">Demo route {entry?.demoPath ?? "not registered"} · trial route {entry?.trialPath ?? "not registered"}</p>
              <label><span className="label">Status</span><select className="field" name="status" defaultValue={application.status}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
              <label><span className="label">Demo access</span><select className="field" name="demoAccess" defaultValue={application.demoAccess}><option value="PUBLIC">Public</option><option value="SIGNED_IN">Signed in</option><option value="DISABLED">Disabled</option></select></label>
              <label><span className="label">Trial days</span><input className="field" name="trialDays" type="number" min={1} max={90} defaultValue={application.trialDays} /></label>
              <div className="flex flex-wrap gap-4 pt-6">
                <label className="flex items-center gap-2"><input type="checkbox" name="trialAvailable" defaultChecked={application.trialAvailable} /> Trial eligible</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="demoAvailable" defaultChecked={application.demoAvailable} /> Demo available</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={application.featured} /> Featured</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="maintenance" defaultChecked={application.maintenance} /> Maintenance</label>
              </div>
              <label className="md:col-span-2"><span className="label">Features, one per line</span><textarea className="field" name="features" defaultValue={application.features.join("\n")} /></label>
              <button className="btn-navy w-fit" type="submit">Save application</button>
            </form>
          );
        })}
      </div>
    </div>
  );
}
