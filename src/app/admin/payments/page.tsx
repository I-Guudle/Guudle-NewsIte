import { PageTitle, StatusPill } from "@/components/ui";
import { listPayments } from "@/features/payments/queries";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const payments = await listPayments();
  return (
    <div>
      <PageTitle title="Payments" text="Payments recorded against invoices. Card checkout stays off until Stripe keys are set." />
      <ul className="space-y-2">
        {payments.map((payment) => (
          <li key={payment.id} className="card flex items-center justify-between gap-3">
            <span>
              <strong>{formatMoney(moneyToCents(payment.amount.toString()))}</strong>
              <br />
              <span className="text-sm text-slate-500">{payment.organization.name} · {payment.invoice?.number ?? "No invoice"} · {formatDate(payment.createdAt)}</span>
            </span>
            <StatusPill value={payment.status} />
          </li>
        ))}
        {payments.length === 0 ? <p className="text-sm text-slate-500">No payments yet.</p> : null}
      </ul>
    </div>
  );
}
