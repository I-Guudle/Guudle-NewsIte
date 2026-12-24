import Link from "next/link";
import { PageTitle, StatusPill } from "@/components/ui";
import { daysOverdue } from "@/lib/billing/enforcement";
import { db } from "@/lib/db";
import { moneyToCents, paidCentsFromPayments } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function SuperInvoicesPage() {
  const invoices = await db.invoice.findMany({ include: { organization: true, payments: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageTitle title="Invoices" text="Project, deposit, milestone, and subscription invoices stay distinct through the invoice purpose." />
      <ul className="space-y-2 text-sm">
        {invoices.map((invoice) => {
          const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
          return <li key={invoice.id} className="card flex flex-wrap justify-between gap-2"><span><Link className="text-aqua" href={`/admin/invoices/${invoice.id}`}>{invoice.number}</Link> · {invoice.organization.name} · {invoice.purpose} · due {formatDate(invoice.dueDate)} · {daysOverdue(invoice.dueDate, balance, invoice.status)} days overdue</span><span><StatusPill value={invoice.status} /> {formatMoney(balance, invoice.currency.toUpperCase())}</span></li>;
        })}
      </ul>
    </div>
  );
}
