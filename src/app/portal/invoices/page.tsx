import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { canViewOrgFinance } from "@/lib/permissions/access-role";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function PortalInvoices() {
  const user = await requireUser(["CLIENT"]);
  if (!canViewOrgFinance(user, user.organizationId)) notFound();
  const invoices = await db.invoice.findMany({
    where: { organizationId: user.organizationId, status: { not: "DRAFT" } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <PageTitle title="Invoices" text="Draft invoices stay with GUUDLE until they are sent." />
      <div className="space-y-2">
        {invoices.map((invoice) => (
          <Link key={invoice.id} href={`/portal/invoices/${invoice.id}`} className="card flex items-center justify-between">
            <span><strong>{invoice.number}</strong><br /><span className="text-sm text-slate-500">Due {formatDate(invoice.dueDate)}</span></span>
            <span className="text-right"><StatusPill value={invoice.status} /><br />{formatMoney(moneyToCents(invoice.total.toString()))}</span>
          </Link>
        ))}
        {invoices.length === 0 ? <p className="text-sm text-slate-500">No sent invoices yet.</p> : null}
      </div>
    </div>
  );
}
