import Link from "next/link";
import { notFound } from "next/navigation";
import { createInvoiceAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can, moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (!can(user.role, "finance:view", user.accessRole) && !can(user.role, "invoices:write", user.accessRole)) notFound();
  const alerts = await readAlerts(searchParams);
  const [invoices, orgs] = await Promise.all([
    db.invoice.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Invoices" text="Draft invoices stay internal until they are marked sent. Payments update the balance; they do not pretend a card charge happened." />
      <Alerts {...alerts} />
      <form action={createInvoiceAction} className="card mb-6 space-y-3">
        <div className="grid gap-3 md:grid-cols-3">
          <label><span className="label">Client</span>
            <select className="field" name="organizationId" required><option value="">Select</option>{orgs.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select>
          </label>
          <label><span className="label">Due date</span><input className="field" type="date" name="dueDate" /></label>
          <label><span className="label">Tax percent</span><input className="field" name="taxPercent" defaultValue="0" /></label>
        </div>
        {[0, 1, 2].map((index) => (
          <div key={index} className="grid gap-3 md:grid-cols-4">
            <label className="md:col-span-2"><span className="label">Line {index + 1}</span><input className="field" name={`description${index}`} /></label>
            <label><span className="label">Qty</span><input className="field" name={`quantity${index}`} defaultValue={index === 0 ? "1" : ""} /></label>
            <label><span className="label">Unit price</span><input className="field" name={`unitAmount${index}`} placeholder="0.00" /></label>
          </div>
        ))}
        <label><span className="label">Notes</span><input className="field" name="notes" /></label>
        <button className="btn-primary" type="submit">Save draft</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Number</th><th>Client</th><th>Status</th><th>Total</th><th>Due</th></tr></thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t border-slate-100">
                <td className="py-3"><Link className="font-semibold text-aqua" href={`/admin/invoices/${invoice.id}`}>{invoice.number}</Link></td>
                <td>{invoice.organization.name}</td>
                <td><StatusPill value={invoice.status} /></td>
                <td>{formatMoney(moneyToCents(invoice.total.toString()))}</td>
                <td>{formatDate(invoice.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
