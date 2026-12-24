import { PageTitle, StatusPill } from "@/components/ui";
import { listPayments } from "@/features/payments/queries";
import { requireUser } from "@/lib/auth";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function PortalPaymentsPage() {
  const user = await requireUser(["CLIENT"]);
  const payments = await listPayments(user.organizationId);
  return (
    <div>
      <PageTitle title="Payments" text="Payments recorded for this workspace." />
      <ul className="space-y-2">
        {payments.map((payment) => (
          <li key={payment.id} className="card flex items-center justify-between gap-3">
            <span>
              <strong>{formatMoney(moneyToCents(payment.amount.toString()))}</strong>
              <br />
              <span className="text-sm text-slate-500">{payment.invoice?.number ?? "No invoice"} · {formatDate(payment.createdAt)}{payment.status === "SUCCEEDED" ? <> · <a className="font-semibold text-aqua" href={`/portal/payments/${payment.id}/receipt`}>Receipt</a></> : null}</span>
            </span>
            <StatusPill value={payment.status} />
          </li>
        ))}
        {payments.length === 0 ? <p className="text-sm text-slate-500">No payments yet.</p> : null}
      </ul>
    </div>
  );
}
