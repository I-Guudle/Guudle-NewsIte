import { billingReviewAction, closeContractAction, reactivateAction, reminderAction, scheduleSuspensionAction, suspendAction, syncScheduleAction, terminateAction } from "@/features/commercial/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { daysOverdue } from "@/lib/billing/enforcement";
import { db } from "@/lib/db";
import { can, isCollectible, moneyToCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";
import { allows } from "@/lib/permissions/access-role";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function FinancePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (!can(user.role, "finance:view", user.accessRole) && !can(user.role, "invoices:write", user.accessRole)) notFound();
  const alerts = await readAlerts(searchParams);
  const [invoices, reminders, contracts] = await Promise.all([
    db.invoice.findMany({
      where: { status: { in: ["SENT", "ISSUED", "PARTIALLY_PAID", "OVERDUE"] } },
      include: { organization: { include: { serviceSuspensions: { where: { status: "ACTIVE" } } } }, payments: true, subscription: true },
      orderBy: { dueDate: "asc" },
      take: 100,
    }),
    db.paymentReminder.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.contract.findMany({ where: { status: { in: ["ACTIVE", "DRAFT"] } }, include: { organization: true }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const rows = invoices.map((invoice) => {
    const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
    const overdue = Boolean(invoice.dueDate && invoice.dueDate.getTime() < Date.now() && isCollectible(invoice.status as InvoiceStatus) && balance > 0);
    return { invoice, balance, overdue };
  }).filter((row) => row.balance > 0);
  return (
    <div>
      <PageTitle title="Finance control" text="Overdue balances, reminders, suspension, reactivation, and contract closure use the invoice and organization records. Reminder email is sent only when SMTP is configured." />
      <Alerts {...alerts} />
      <div className="mb-4 flex flex-wrap gap-2">
        <form action={reminderAction}><button className="btn-primary" type="submit">Record payment reminders</button></form>
        <form action={syncScheduleAction}><button className="btn-ghost" type="submit">Match paid milestone invoices</button></form>
      </div>
      <div className="card mb-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Invoice</th><th>Client</th><th>Purpose</th><th>Due</th><th>Balance</th><th>Workspace</th><th></th></tr></thead>
          <tbody>
            {rows.map(({ invoice, balance, overdue }) => (
              <tr key={invoice.id} className="border-t border-slate-100">
                <td className="py-3">{invoice.number}<br /><StatusPill value={invoice.status} /></td>
                <td>{invoice.organization.name}</td>
                <td>{invoice.purpose}</td>
                <td>{formatDate(invoice.dueDate)}{overdue ? " · overdue" : ""}</td>
                <td>{formatMoney(balance)}</td>
                <td><StatusPill value={invoice.organization.status} /></td>
                <td className="space-y-2">
                  <p>{daysOverdue(invoice.dueDate, balance, invoice.status)} days overdue</p>
                  {invoice.purpose === "SUBSCRIPTION" && invoice.subscriptionId ? (
                    <form action={suspendAction} className="flex flex-wrap gap-2">
                      <input type="hidden" name="invoiceId" value={invoice.id} />
                      <input className="field" name="reason" required placeholder="Suspension reason" />
                      <button className="btn-ghost" type="submit">Suspend subscription</button>
                    </form>
                  ) : <p className="text-slate-500">This {invoice.purpose.toLowerCase()} invoice does not suspend a software subscription.</p>}
                  {invoice.purpose === "SUBSCRIPTION" && invoice.subscriptionId ? (
                    <form action={scheduleSuspensionAction} className="flex flex-wrap gap-2">
                      <input type="hidden" name="invoiceId" value={invoice.id} />
                      <input className="field" type="date" name="effectiveOn" required />
                      <input className="field" name="reason" required placeholder="Reason for the scheduled date" />
                      <button className="btn-ghost" type="submit">Schedule suspension</button>
                    </form>
                  ) : null}
                  {invoice.subscriptionId && invoice.organization.serviceSuspensions.some((item) => item.subscriptionId === invoice.subscriptionId) ? (
                    <form action={reactivateAction}><input type="hidden" name="subscriptionId" value={invoice.subscriptionId} /><button className="btn-ghost" type="submit">Restore after payment</button></form>
                  ) : null}
                  <form action={billingReviewAction} className="flex flex-wrap gap-2">
                    <input type="hidden" name="organizationId" value={invoice.organizationId} />
                    <input type="hidden" name="invoiceId" value={invoice.id} />
                    <select className="field" name="kind"><option value="DISPUTE">Dispute</option><option value="ARRANGEMENT">Arrangement</option><option value="EXEMPTION">Exemption</option></select>
                    <input className="field" name="reason" required placeholder="Review reason" />
                    <button className="btn-ghost" type="submit">Open review</button>
                  </form>
                  {allows(user.accessRole, "accounts.terminate") && invoice.organization.status !== "TERMINATED" ? (
                    <form action={terminateAction} className="flex flex-wrap gap-2">
                      <input type="hidden" name="organizationId" value={invoice.organizationId} />
                      <input className="field" name="reason" required placeholder="Termination reason" />
                      <button className="btn-danger" type="submit">Request termination</button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 ? <p className="pt-3 text-sm text-slate-500">No open invoice balances.</p> : null}
      </div>
      <section className="card mb-6">
        <h2 className="font-bold">Open contracts</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {contracts.map((contract) => (
            <li key={contract.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>{contract.organization.name} · {contract.title} · <StatusPill value={contract.status} /></span>
              <form action={closeContractAction}><input type="hidden" name="contractId" value={contract.id} /><button className="btn-ghost" type="submit">Close contract</button></form>
            </li>
          ))}
          {contracts.length === 0 ? <li>No open contracts.</li> : null}
        </ul>
      </section>
      <section className="card">
        <h2 className="font-bold">Reminder record</h2>
        <ul className="mt-3 space-y-2 text-sm">{reminders.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.organization.name} · {item.kind} · {item.note}</li>)}{reminders.length === 0 ? <li>No reminders recorded.</li> : null}</ul>
      </section>
    </div>
  );
}
