import { createContractAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function ContractsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  const [contracts, orgs] = await Promise.all([
    db.contract.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" } }),
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Contracts" text="Contract records keep value and dates next to the client workspace." />
      <Alerts {...alerts} />
      <form action={createContractAction} className="card mb-6 grid gap-3 md:grid-cols-2">
        <label><span className="label">Client</span><select className="field" name="organizationId" required><option value="">Select</option>{orgs.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select></label>
        <label><span className="label">Title</span><input className="field" name="title" required /></label>
        <label><span className="label">Value</span><input className="field" name="value" required placeholder="12000.00" /></label>
        <label><span className="label">Starts</span><input className="field" type="date" name="startsOn" /></label>
        <label><span className="label">Ends</span><input className="field" type="date" name="endsOn" /></label>
        <button className="btn-primary" type="submit">Save contract</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Title</th><th>Client</th><th>Status</th><th>Value</th><th>Ends</th></tr></thead>
          <tbody>
            {contracts.map((contract) => (
              <tr key={contract.id} className="border-t border-slate-100">
                <td className="py-3 font-semibold">{contract.title}</td>
                <td>{contract.organization.name}</td>
                <td><StatusPill value={contract.status} /></td>
                <td>{formatMoney(moneyToCents(contract.value.toString()))}</td>
                <td>{formatDate(contract.endsOn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
