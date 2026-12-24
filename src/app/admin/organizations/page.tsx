import { PageTitle, StatusPill } from "@/components/ui";
import { listOrganizations } from "@/features/organizations/queries";

export const dynamic = "force-dynamic";

export default async function OrganizationsPage() {
  const organizations = await listOrganizations();
  return (
    <div>
      <PageTitle title="Organizations" text="Internal and client workspaces stored in PostgreSQL." />
      <ul className="space-y-2">
        {organizations.map((organization) => (
          <li key={organization.id} className="card flex items-center justify-between gap-3">
            <span>
              <strong>{organization.name}</strong>
              <br />
              <span className="text-sm text-slate-500">{organization.type} · {organization._count.memberships} memberships · {organization._count.projects} projects</span>
            </span>
            <StatusPill value={organization.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
