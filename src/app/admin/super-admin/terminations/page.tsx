import { advanceTerminationAction, approveTerminationAction, cancelTerminationAction, completeTerminationAction, dataExportAction, reinstateAction, retentionAction, terminateAction } from "@/features/commercial/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { nextTerminationStage } from "@/lib/billing/lifecycle";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function TerminationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  const [requests, organizations] = await Promise.all([
    db.terminationRequest.findMany({
      include: { organization: true, approvals: true, exports: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    db.organization.findMany({ where: { type: "CLIENT", status: { not: "TERMINATED" } }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Terminations" text="Each stage is recorded. Completion closes access and keeps invoices, payments, projects, documents, and audit history." />
      <Alerts {...alerts} />
      <form action={terminateAction} className="card mb-4 grid gap-3 md:grid-cols-[1fr_2fr_auto] md:items-end">
        <label>
          <span className="label">Client</span>
          <select className="field" name="organizationId" required>
            <option value="">Select a client</option>
            {organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Reason</span>
          <input className="field" name="reason" required placeholder="Why termination is being requested" />
        </label>
        <button className="btn-danger" type="submit">Request termination</button>
      </form>
      <div className="space-y-4">
        {requests.map((request) => {
          const next = nextTerminationStage(request.status);
          return (
            <article key={request.id} className="card space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">{request.organization.name}</h2>
                <StatusPill value={request.status} />
              </div>
              <p>{request.reason}</p>
              <p className="text-slate-600">Requested {formatDate(request.createdAt)} · effective {formatDate(request.effectiveAt)} · notice {formatDate(request.noticeIssuedAt)}</p>
              <p className="text-slate-600">Approvals: {request.approvals.map((item) => item.decision).join(", ") || "None"} · Exports: {request.exports.map((item) => item.status).join(", ") || "None"}</p>
              {next && next !== "COMPLETED" && next !== "RETENTION_APPLIED" ? (
                <form action={advanceTerminationAction} className="grid gap-2 md:grid-cols-2">
                  <input type="hidden" name="requestId" value={request.id} />
                  <p className="md:col-span-2 font-semibold">Next stage: {next}</p>
                  {([
                    ["contractsReviewed", "Contracts reviewed", request.contractsReviewed],
                    ["invoicesReviewed", "Invoices and arrangements reviewed", request.invoicesReviewed],
                    ["projectsReviewed", "Projects reviewed", request.projectsReviewed],
                    ["deliverablesReviewed", "Deliverables reviewed", request.deliverablesReviewed],
                    ["subscriptionsReviewed", "Subscriptions reviewed", request.subscriptionsReviewed],
                    ["dependenciesReviewed", "Other services reviewed", request.dependenciesReviewed],
                    ["retentionReviewed", "Retention reviewed", request.retentionReviewed],
                  ] as const).map(([name, label, checked]) => (
                    <label key={name} className="flex items-center gap-2"><input type="checkbox" name={name} defaultChecked={checked} /> {label}</label>
                  ))}
                  <label><span className="label">Effective date</span><input className="field" type="date" name="effectiveOn" defaultValue={request.effectiveAt ? request.effectiveAt.toISOString().slice(0, 10) : ""} /></label>
                  <button className="btn-navy w-fit" type="submit">Move to {next}</button>
                </form>
              ) : null}
              {request.status === "APPROVAL_PENDING" ? (
                <form action={approveTerminationAction} className="flex flex-wrap gap-2">
                  <input type="hidden" name="requestId" value={request.id} />
                  <input className="field" name="reason" required placeholder="Approval reason" />
                  <button className="btn-primary" type="submit">Approve as a second administrator</button>
                </form>
              ) : null}
              {request.status !== "CANCELLED" && request.status !== "COMPLETED" && request.status !== "RETENTION_APPLIED" ? (
              <form action={dataExportAction} className="flex flex-wrap gap-2">
                <input type="hidden" name="requestId" value={request.id} />
                <select className="field" name="status"><option value="DELIVERED">Export delivered</option><option value="WAIVED">Export waived</option></select>
                <input className="field" name="note" required placeholder="What was exported or why it was waived" />
                <button className="btn-ghost" type="submit">Record data export</button>
              </form>
              ) : null}
              {request.status === "FINAL_CHECKS" ? (
                <form action={completeTerminationAction} className="flex flex-wrap gap-2">
                  <input type="hidden" name="requestId" value={request.id} />
                  <input className="field" name="confirmationName" required placeholder={request.organization.name} />
                  <button className="btn-danger" type="submit">Complete termination</button>
                </form>
              ) : null}
              {request.status === "COMPLETED" ? (
                <form action={retentionAction}><input type="hidden" name="requestId" value={request.id} /><button className="btn-ghost" type="submit">Apply retention without deleting records</button></form>
              ) : null}
              {request.status === "COMPLETED" || request.status === "RETENTION_APPLIED" ? (
                <form action={reinstateAction} className="flex flex-wrap gap-2">
                  <input type="hidden" name="requestId" value={request.id} />
                  <input className="field" name="confirmationName" required placeholder={request.organization.name} />
                  <input className="field" name="reason" required placeholder="Reinstatement reason" />
                  <button className="btn-navy" type="submit">Reinstate through recovery</button>
                </form>
              ) : null}
              {request.status !== "COMPLETED" && request.status !== "RETENTION_APPLIED" && request.status !== "CANCELLED" ? (
                <form action={cancelTerminationAction} className="flex flex-wrap gap-2">
                  <input type="hidden" name="requestId" value={request.id} />
                  <input className="field" name="reason" required placeholder="Reason to cancel" />
                  <button className="btn-ghost" type="submit">Cancel termination</button>
                </form>
              ) : null}
            </article>
          );
        })}
        {requests.length === 0 ? <p className="text-sm text-slate-500">No termination requests yet.</p> : null}
      </div>
    </div>
  );
}
