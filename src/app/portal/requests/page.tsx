import { clientApproveAction, submitPortalRequest } from "@/features/commercial/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function PortalRequests({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const organization = await db.organization.findUnique({ where: { id: user.organizationId } });
  const rows = await db.commercialOpportunity.findMany({ where: { organizationId: user.organizationId }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageTitle title="Requests" text="Requests stay with your organization. GUUDLE prepares the quotation. Approving a proposal does not by itself start development." />
      <Alerts {...alerts} />
      <ul className="mb-6 space-y-2 text-sm">
        {rows.map((row) => (
          <li key={row.id} className="card flex flex-wrap items-center justify-between gap-3">
            <span><strong>{row.title}</strong><br />{row.kind === "CUSTOM_SAAS" ? "Custom SaaS" : "Custom project"} · <StatusPill value={row.status} /></span>
            {["PROPOSAL_SENT", "CLIENT_REVIEW", "NEGOTIATION"].includes(row.status) && !row.clientApprovedAt ? (
              <form action={clientApproveAction}><input type="hidden" name="id" value={row.id} /><button className="btn-primary" type="submit">Accept proposal</button></form>
            ) : null}
          </li>
        ))}
        {rows.length === 0 ? <li className="text-slate-500">No requests for this workspace.</li> : null}
      </ul>
      <h2 className="font-bold">New custom project</h2>
      <form action={submitPortalRequest} className="card mt-3 grid gap-3">
        <input type="hidden" name="kind" value="CUSTOM_PROJECT" />
        <input type="hidden" name="companyName" value={organization?.name ?? ""} />
        <input type="hidden" name="contactName" value={user.name} />
        <input type="hidden" name="email" value={user.email} />
        <label><span className="label">Title</span><input className="field" name="title" required /></label>
        <label><span className="label">Category</span><input className="field" name="category" /></label>
        <label><span className="label">Requirements</span><textarea className="field min-h-24" name="summary" required /></label>
        <label><span className="label">Specifications</span><textarea className="field min-h-24" name="requirements" /></label>
        <label><span className="label">Timeframe</span><input className="field" name="timeline" /></label>
        <label><span className="label">Budget range</span><input className="field" name="budgetRange" /></label>
        <button className="btn-primary" type="submit">Submit project request</button>
      </form>
      <h2 className="mt-8 font-bold">New custom SaaS application</h2>
      <form action={submitPortalRequest} className="card mt-3 grid gap-3">
        <input type="hidden" name="kind" value="CUSTOM_SAAS" />
        <input type="hidden" name="companyName" value={organization?.name ?? ""} />
        <input type="hidden" name="contactName" value={user.name} />
        <input type="hidden" name="email" value={user.email} />
        <label><span className="label">Application title</span><input className="field" name="title" required /></label>
        <label><span className="label">Industry</span><input className="field" name="industry" /></label>
        <label><span className="label">Problem and objectives</span><textarea className="field min-h-24" name="summary" required /></label>
        <label><span className="label">Modules, users, tenants, integrations, security, hosting</span><textarea className="field min-h-24" name="requirements" /></label>
        <label><span className="label">Timeframe</span><input className="field" name="timeline" /></label>
        <label><span className="label">Budget range</span><input className="field" name="budgetRange" /></label>
        <button className="btn-primary" type="submit">Submit SaaS request</button>
      </form>
    </div>
  );
}
