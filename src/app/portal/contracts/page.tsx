import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function ContractsPage() {
  const user = await requireUser(["CLIENT"]);
  const contracts = await db.contract.findMany({
    where: { organizationId: user.organizationId, clientVisible: true, kind: { notIn: ["ESTIMATE", "PROPOSAL"] } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageTitle title="Contracts" text="Shared agreements for this organization, including renewal dates." />
      <ul className="space-y-2">
        {contracts.map((contract) => (
          <li key={contract.id} className="card flex items-center justify-between gap-3">
            <span><strong>{contract.title}</strong><br /><span className="text-sm text-slate-500">{contract.kind} · {formatMoney(moneyToCents(contract.value.toString()))} · renews {formatDate(contract.endsOn)}</span></span>
            <StatusPill value={contract.status} />
          </li>
        ))}
        {contracts.length === 0 ? <li className="text-sm text-slate-500">No contracts have been shared.</li> : null}
      </ul>
    </div>
  );
}
