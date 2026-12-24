import { PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function SuperPaymentsPage() {
  const payments = await db.payment.findMany({ include: { organization: true, invoice: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageTitle title="Payments" text="Succeeded payments are received funds. Failed and pending attempts are shown separately and are not treated as revenue." />
      <ul className="space-y-2 text-sm">{payments.map((payment) => <li key={payment.id} className="card flex justify-between"><span>{formatDate(payment.receivedOn ?? payment.createdAt)} · {payment.organization.name} · {payment.invoice?.number ?? "Unallocated"} · {payment.method || "Stripe or manual"} · {payment.reference || "No reference"}</span><span><StatusPill value={payment.status} /> {formatMoney(moneyToCents(payment.amount.toString()), payment.currency.toUpperCase())}</span></li>)}</ul>
    </div>
  );
}
