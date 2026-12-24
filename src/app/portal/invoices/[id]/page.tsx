import { notFound } from "next/navigation";
import { payInvoiceAction } from "@/features/support/portal-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents, paidCentsFromPayments } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";
import { stripeStatus } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function PortalInvoice({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const invoice = await db.invoice.findFirst({
    where: { id, organizationId: user.organizationId, status: { not: "DRAFT" } },
    include: { lines: true, payments: true, creditNotes: true },
  });
  if (!invoice) notFound();
  const stripe = stripeStatus();
  const total = moneyToCents(invoice.total.toString());
  const paid = paidCentsFromPayments(invoice.payments);
  const credit = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
  return (
    <div>
      <PageTitle title={invoice.number} />
      <Alerts {...alerts} />
      <StatusPill value={invoice.status} />
      <ul className="card mt-4 text-sm">
        {invoice.lines.map((line) => <li key={line.id} className="flex justify-between py-2">{line.description} × {line.quantity}<span>{formatMoney(line.quantity * moneyToCents(line.unitAmount.toString()))}</span></li>)}
      </ul>
      <p className="mt-3 text-sm">Balance {formatMoney(Math.max(0, total - paid - credit))}</p>
      <p className="mt-2 text-sm"><a className="font-semibold text-aqua" href={`/portal/invoices/${invoice.id}/pdf`}>Download PDF</a></p>
      {invoice.creditNotes.length > 0 ? (
        <section className="mt-4">
          <h2 className="font-bold">Credit notes</h2>
          <ul className="mt-2 text-sm">{invoice.creditNotes.map((note) => <li key={note.id}>{note.number} · {formatMoney(moneyToCents(note.amount.toString()))} · {note.reason}</li>)}</ul>
        </section>
      ) : null}
      {invoice.status === "SENT" || invoice.status === "ISSUED" || invoice.status === "PARTIALLY_PAID" || invoice.status === "OVERDUE" ? (
        stripe.checkout && stripe.webhooks ? (
          <form action={payInvoiceAction} className="mt-4"><input type="hidden" name="invoiceId" value={invoice.id} /><button className="btn-primary" type="submit">Pay with card</button></form>
        ) : (
          <p className="mt-4 text-sm text-amber-800">Card payment is unavailable until GUUDLE configures STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. Ask your account manager to record the payment.</p>
        )
      ) : null}
    </div>
  );
}
