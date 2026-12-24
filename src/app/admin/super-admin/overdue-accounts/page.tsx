import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { daysOverdue } from "@/lib/billing/enforcement";
import { db } from "@/lib/db";
import { isCollectible, moneyToCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function OverdueAccountsPage() {
  const invoices = await db.invoice.findMany({ where: { status: { in: ["SENT", "ISSUED", "PARTIALLY_PAID", "OVERDUE"] } }, include: { organization: true, payments: true } });
  const rows = invoices.map((invoice) => {
    const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
    return { invoice, balance, late: daysOverdue(invoice.dueDate, balance, invoice.status) };
  }).filter((row) => row.late > 0 && isCollectible(row.invoice.status as InvoiceStatus) && row.balance > 0);
  return (
    <div>
      <PageTitle title="Overdue accounts" text="An invoice appears here only when it has a due date in the past, a remaining balance, and a collectible status." />
      <ul className="space-y-2 text-sm">{rows.map(({ invoice, balance, late }) => <li key={invoice.id} className="card"><Link className="text-aqua" href={`/admin/invoices/${invoice.id}`}>{invoice.number}</Link> · {invoice.organization.name} · {invoice.purpose} · {late} days · {formatMoney(balance, invoice.currency.toUpperCase())}</li>)}{rows.length === 0 ? <li>No overdue balances.</li> : null}</ul>
    </div>
  );
}
