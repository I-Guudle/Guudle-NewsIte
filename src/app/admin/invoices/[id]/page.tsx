import { notFound } from "next/navigation";
import Link from "next/link";
import { invoiceStatusAction, recordPaymentAction, refundInvoiceAction } from "@/features/clients/admin-actions";
import { creditNoteAction } from "@/features/clients/operations-actions";
import { ConfirmSubmit } from "@/components/ui/confirm";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { canViewOrgFinance } from "@/lib/permissions/access-role";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can, moneyToCents, paidCentsFromPayments } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";
import { stripeStatus } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function InvoiceDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const invoice = await db.invoice.findUnique({ where: { id }, include: { organization: true, lines: true, payments: { orderBy: { createdAt: "desc" } } } });
  if (!invoice || !canViewOrgFinance(user, invoice.organizationId)) notFound();
  const paid = paidCentsFromPayments(invoice.payments);
  const total = moneyToCents(invoice.total.toString());
  const stripe = stripeStatus();
  return (
    <div>
      <PageTitle title={invoice.number} text={invoice.organization.name} />
      <Alerts {...alerts} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusPill value={invoice.status} />
        <span className="text-sm">Total {formatMoney(total)} · Paid {formatMoney(paid)} · Balance {formatMoney(Math.max(0, total - paid))}</span>
      </div>
      {!stripe.checkout || !stripe.webhooks ? (
        <p className="mb-4 text-sm text-amber-800">Online checkout is off until STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set. Manual payments below are the available path.</p>
      ) : null}
      <div className="card mb-4">
        <ul className="text-sm">
          {invoice.lines.map((line) => (
            <li key={line.id} className="flex justify-between border-b border-slate-100 py-2">
              <span>{line.description} × {line.quantity}</span>
              <span>{formatMoney(moneyToCents(line.unitAmount.toString()) * line.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="pt-3 text-sm text-slate-500">Tax {formatMoney(moneyToCents(invoice.tax.toString()))} · Due {formatDate(invoice.dueDate)} · Issued totals stay fixed. Use a credit note to reduce what is still collectible.</p>
        <p className="pt-2"><Link className="text-sm font-semibold text-aqua" href={`/admin/invoices/${invoice.id}/pdf`}>Download PDF</Link></p>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {invoice.status === "DRAFT" ? <form action={invoiceStatusAction}><input type="hidden" name="invoiceId" value={invoice.id} /><input type="hidden" name="status" value="ISSUED" /><button className="btn-primary" type="submit">Issue invoice</button></form> : null}
        {(invoice.status === "SENT" || invoice.status === "ISSUED" || invoice.status === "PARTIALLY_PAID") ? <form action={invoiceStatusAction}><input type="hidden" name="invoiceId" value={invoice.id} /><input type="hidden" name="status" value="OVERDUE" /><button className="btn-ghost" type="submit">Mark overdue</button></form> : null}
        {can(user.role, "invoices:void", user.accessRole) && invoice.status !== "PAID" && invoice.status !== "VOID" && invoice.status !== "REFUNDED" ? <ConfirmSubmit action={invoiceStatusAction} label="Void" message="Void this invoice? Issued financial history stays on record." hidden={{ invoiceId: invoice.id, status: "VOID" }} /> : null}
        {can(user.role, "invoices:refund", user.accessRole) && invoice.status === "PAID" ? <form action={refundInvoiceAction} className="flex flex-wrap items-end gap-2"><input type="hidden" name="invoiceId" value={invoice.id} /><label><span className="label">Second approver email</span><input className="field" type="email" name="approverEmail" required /></label><button className="btn-danger" type="submit">Refund</button></form> : null}
      </div>
      {(invoice.status === "SENT" || invoice.status === "ISSUED" || invoice.status === "PARTIALLY_PAID" || invoice.status === "OVERDUE") ? (
        <form action={recordPaymentAction} className="card mb-6 flex flex-wrap items-end gap-3">
          <input type="hidden" name="invoiceId" value={invoice.id} />
          <label><span className="label">Amount</span><input className="field" name="amount" defaultValue={(Math.max(0, total - paid) / 100).toFixed(2)} required /></label>
          <label><span className="label">Method</span><input className="field" name="method" placeholder="Bank transfer" required /></label>
          <label><span className="label">Reference</span><input className="field" name="reference" required /></label>
          <label><span className="label">Received on</span><input className="field" type="date" name="receivedOn" required /></label>
          <button className="btn-navy" type="submit">Record payment</button>
        </form>
      ) : null}
      {invoice.status !== "DRAFT" && invoice.status !== "VOID" ? (
        <form action={creditNoteAction} className="card mb-6 flex flex-wrap items-end gap-3">
          <input type="hidden" name="invoiceId" value={invoice.id} />
          <label><span className="label">Credit note amount</span><input className="field" name="amount" required /></label>
          <label><span className="label">Reason</span><input className="field" name="reason" required /></label>
          <button className="btn-ghost" type="submit">Record credit note</button>
        </form>
      ) : null}
      <ul className="space-y-2 text-sm">
        {invoice.payments.map((payment) => (
          <li key={payment.id} className="card flex justify-between"><span>{formatDate(payment.createdAt)} · {payment.stripeCheckoutSessionId ? "Stripe checkout" : "Manual"}</span><span><StatusPill value={payment.status} /> {formatMoney(moneyToCents(payment.amount.toString()))}</span></li>
        ))}
      </ul>
    </div>
  );
}
