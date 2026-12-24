import { approveProposalAction } from "@/features/portal/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function ProposalsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const documents = await db.contract.findMany({
    where: { organizationId: user.organizationId, clientVisible: true, kind: { in: ["ESTIMATE", "PROPOSAL"] } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageTitle title="Estimates and Proposals" text="Only documents GUUDLE has shared with this organization are listed." />
      <Alerts {...alerts} />
      <ul className="space-y-3">
        {documents.map((document) => (
          <li key={document.id} className="card">
            <div className="flex items-center justify-between gap-3"><h2 className="font-bold">{document.title}</h2><StatusPill value={document.status} /></div>
            <p className="mt-2 text-sm text-slate-600">{document.kind} · {formatMoney(moneyToCents(document.value.toString()))} · {formatDate(document.startsOn)} to {formatDate(document.endsOn)}</p>
            {document.approvedAt ? <p className="mt-1 text-sm">Approved {formatDate(document.approvedAt)}</p> : null}
            {document.status === "DRAFT" ? (
              <form action={approveProposalAction} className="mt-3"><input type="hidden" name="contractId" value={document.id} /><button className="btn-primary" type="submit">Approve</button></form>
            ) : null}
          </li>
        ))}
        {documents.length === 0 ? <li className="text-sm text-slate-500">No estimates or proposals have been shared.</li> : null}
      </ul>
    </div>
  );
}
