import { PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SuperOrganizationsPage() {
  const organizations = await db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" }, take: 100 });
  return (
    <div>
      <PageTitle title="Organizations" text="Client workspaces. Status comes from the organization record." />
      <ul className="space-y-2 text-sm">{organizations.map((organization) => <li key={organization.id} className="card flex justify-between"><span>{organization.name}</span><StatusPill value={organization.status} /></li>)}</ul>
    </div>
  );
}
