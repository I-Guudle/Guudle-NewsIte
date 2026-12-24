import Link from "next/link";
import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage() {
  await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const rows = await db.commercialOpportunity.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <PageTitle title="Opportunities" text="Custom project and custom SaaS requests. A submission stays in review until staff record a quotation, approvals, and any required deposit." />
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Request</th><th>Type</th><th>Client</th><th>Status</th><th>Received</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="py-3"><Link className="font-semibold text-aqua" href={`/admin/opportunities/${row.id}`}>{row.title}</Link><br /><span className="text-slate-500">{row.companyName}</span></td>
                <td>{row.kind === "CUSTOM_SAAS" ? "Custom SaaS" : "Custom project"}</td>
                <td>{row.organization?.name ?? "Not linked"}</td>
                <td><StatusPill value={row.status} /></td>
                <td>{formatDate(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="pt-3 text-sm text-slate-500">No requests yet.</p> : null}
      </div>
    </div>
  );
}
