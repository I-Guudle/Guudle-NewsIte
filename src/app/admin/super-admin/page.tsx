import Link from "next/link";
import { notFound } from "next/navigation";
import { billingPolicyAction, cancelScheduledSuspensionAction, revokeSessionsAction } from "@/features/commercial/actions";
import { oversightSnapshot } from "@/features/reporting/oversight";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { allows } from "@/lib/permissions/access-role";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

function MoneyList({ rows }: { rows: { currency: string; cents: number }[] }) {
  if (rows.length === 0) return <span>0</span>;
  return <span>{rows.map((row) => formatMoney(row.cents, row.currency)).join(" · ")}</span>;
}

export default async function SuperAdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (user.accessRole !== "SUPER_ADMIN" && !allows(user.accessRole, "settings.manage")) notFound();
  const query = await searchParams;
  const alerts = await readAlerts(searchParams);
  const period = typeof query.period === "string" ? query.period : "current";
  const filter = typeof query.watch === "string" ? query.watch : "";
  const snapshot = await oversightSnapshot(period);
  const directory = filter ? snapshot.directory.filter((row) => row.label === filter) : snapshot.directory;
  const filters = ["Active", "Trial", "Payment Due", "Overdue", "Suspension Pending", "Temporarily Suspended", "Termination Pending", "Terminated", "Cancelled Subscription"];
  return (
    <div>
      <PageTitle title="Super Admin" text={`${snapshot.window.label}: ${formatDate(snapshot.window.start)} to ${formatDate(snapshot.window.end)}. Amounts stay in their own currency. Received revenue counts only payments stored as succeeded.`} />
      <Alerts {...alerts} />
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <Link className={period === "current" ? "btn-primary" : "btn-ghost"} href="/admin/super-admin?period=current">Current month</Link>
        <Link className={period === "previous" ? "btn-primary" : "btn-ghost"} href="/admin/super-admin?period=previous">Previous month</Link>
        <Link className={period === "ytd" ? "btn-primary" : "btn-ghost"} href="/admin/super-admin?period=ytd">Year to date</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Registered clients", String(snapshot.registeredClients)],
          ["Active organizations", String(snapshot.activeOrganizations)],
          ["Suspended organizations", String(snapshot.suspendedOrganizations)],
          ["Terminated organizations", String(snapshot.terminatedOrganizations)],
          ["Active SaaS subscriptions", String(snapshot.activeSubscriptions)],
          ["New subscriptions", String(snapshot.newSubscriptions)],
          ["Cancelled subscriptions", String(snapshot.cancelledSubscriptions)],
          ["Custom project requests", String(snapshot.projectRequests)],
          ["Custom SaaS opportunities", String(snapshot.saasOpportunities)],
          ["Projects in development", String(snapshot.projectsInDevelopment)],
          ["Issued invoices", String(snapshot.issuedInvoices)],
          ["Overdue invoices", String(snapshot.overdueInvoices)],
          ["Approaching suspension", String(snapshot.approaching)],
        ].map(([label, value]) => (
          <article key={label} className="card"><p className="text-xs uppercase tracking-wide text-slate-500">{label}</p><p className="mt-1 text-2xl font-extrabold text-navy">{value}</p></article>
        ))}
        <article className="card"><p className="text-xs uppercase tracking-wide text-slate-500">Monthly recurring revenue</p><p className="mt-1 text-lg font-extrabold text-navy"><MoneyList rows={snapshot.mrr} /></p></article>
        <article className="card"><p className="text-xs uppercase tracking-wide text-slate-500">Annual recurring revenue</p><p className="mt-1 text-lg font-extrabold text-navy"><MoneyList rows={snapshot.arr} /></p></article>
        <article className="card"><p className="text-xs uppercase tracking-wide text-slate-500">Outstanding balances</p><p className="mt-1 text-lg font-extrabold text-navy"><MoneyList rows={snapshot.outstanding} /></p></article>
        <article className="card"><p className="text-xs uppercase tracking-wide text-slate-500">Payments received</p><p className="mt-1 text-lg font-extrabold text-navy"><MoneyList rows={snapshot.received} /></p></article>
        <article className="card"><p className="text-xs uppercase tracking-wide text-slate-500">Failed payments</p><p className="mt-1 text-lg font-extrabold text-navy"><MoneyList rows={snapshot.failed} /></p></article>
        <article className="card"><p className="text-xs uppercase tracking-wide text-slate-500">Refunds</p><p className="mt-1 text-lg font-extrabold text-navy"><MoneyList rows={snapshot.refunded} /></p></article>
      </div>

      <section className="mt-8">
        <h2 className="font-bold">Client directory</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Link className={!filter ? "btn-primary" : "btn-ghost"} href={`/admin/super-admin?period=${period}`}>All</Link>
          {filters.map((item) => <Link key={item} className={filter === item ? "btn-primary" : "btn-ghost"} href={`/admin/super-admin?period=${period}&watch=${encodeURIComponent(item)}`}>{item}</Link>)}
        </div>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="text-slate-500"><th className="py-2">Organization</th><th>Watch</th><th>Subscriptions</th><th></th></tr></thead>
            <tbody>
              {directory.map(({ organization, label }) => (
                <tr key={organization.id} className="border-t border-slate-100">
                  <td className="py-3">{organization.name}<br /><span className="text-slate-500">{organization.client?.email ?? organization.email ?? ""}</span></td>
                  <td>{label}</td>
                  <td>{organization.subscriptions.map((item) => `${item.plan.name} ${item.status}`).join(", ") || "None"}</td>
                  <td>{organization.client ? <Link className="text-aqua" href={`/admin/clients/${organization.client.id}`}>Profile</Link> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {directory.length === 0 ? <p className="pt-3 text-sm text-slate-500">No clients match this filter.</p> : null}
        </div>
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="font-bold">Upcoming renewals</h2>
          <ul className="mt-3 space-y-2 text-sm">{snapshot.renewals.map((item) => <li key={item.id}>{item.organization.name} · {item.plan.name} · {formatDate(item.currentPeriodEnd)}</li>)}{snapshot.renewals.length === 0 ? <li>No renewals in the next 30 days.</li> : null}</ul>
        </div>
        <div className="card">
          <h2 className="font-bold">Recent administrative actions</h2>
          <ul className="mt-3 space-y-2 text-sm">{snapshot.audits.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.actor?.name ?? "System"} · {item.action}</li>)}{snapshot.audits.length === 0 ? <li>No actions in this period.</li> : null}</ul>
        </div>
      </section>

      <section className="mt-8 card">
        <h2 className="font-bold">Service suspensions</h2>
        <p className="mt-1 text-sm text-slate-600">A suspension applies to the linked subscription. It does not close the organization or unrelated paid services. Billing, invoices, and support stay available.</p>
        <form action={revokeSessionsAction} className="mt-3 flex flex-wrap items-end gap-2 text-sm">
          <label><span className="label">Revoke sessions</span>
            <select className="field" name="organizationId" required>
              <option value="">Choose a client</option>
              {snapshot.directory.map(({ organization }) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}
            </select>
          </label>
          <label><span className="label">Reason</span><input className="field" name="reason" required /></label>
          <button className="btn-ghost" type="submit">Revoke sessions</button>
        </form>
        <ul className="mt-3 space-y-2 text-sm">
          {snapshot.suspensions.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>{item.organization.name} · {item.subscription?.plan.name ?? item.scope} · <StatusPill value={item.status} /> · {item.reason} · effective {formatDate(item.effectiveAt)}</span>
              {item.status === "SCHEDULED" ? (
                <form action={cancelScheduledSuspensionAction} className="flex gap-2">
                  <input type="hidden" name="suspensionId" value={item.id} />
                  <input className="field" name="reason" required placeholder="Reason to cancel" />
                  <button className="btn-ghost" type="submit">Cancel scheduled suspension</button>
                </form>
              ) : null}
            </li>
          ))}
          {snapshot.suspensions.length === 0 ? <li>No active or scheduled service suspensions.</li> : null}
        </ul>
      </section>

      <section className="mt-8 card space-y-3">
        <h2 className="font-bold">Termination</h2>
        <p className="text-sm text-slate-600">Termination is a staged workflow. It is separate from suspension and does not delete invoices, projects, or documents.</p>
        <Link className="btn-navy inline-flex" href="/admin/super-admin/terminations">Open termination workflow</Link>
      </section>

      {allows(user.accessRole, "settings.manage") ? (
        <form action={billingPolicyAction} className="card mt-8 grid gap-3 md:grid-cols-2">
          <h2 className="font-bold md:col-span-2">Billing enforcement policy</h2>
          <label><span className="label">Reminder days before due</span><input className="field" name="reminderDaysBefore" type="number" min="0" defaultValue={snapshot.policy?.reminderDaysBefore ?? 3} /></label>
          <label><span className="label">Grace days</span><input className="field" name="graceDays" type="number" min="0" defaultValue={snapshot.policy?.graceDays ?? 7} /></label>
          <label><span className="label">Warning days</span><input className="field" name="warningDays" type="number" min="0" defaultValue={snapshot.policy?.warningDays ?? 2} /></label>
          <label><span className="label">Termination notice days</span><input className="field" name="terminationNoticeDays" type="number" min="0" defaultValue={snapshot.policy?.terminationNoticeDays ?? 14} /></label>
          <label><span className="label">Suspension scope</span>
            <select className="field" name="suspendScope" defaultValue={snapshot.policy?.suspendScope ?? "SUBSCRIPTION"}>
              <option value="SUBSCRIPTION">Subscription only</option>
              <option value="ORGANIZATION">Organization, when the contract allows it</option>
            </select>
          </label>
          <label className="flex items-center gap-2"><input type="checkbox" name="requireWarning" defaultChecked={snapshot.policy?.requireWarning ?? true} /> Require a recorded warning</label>
          <fieldset className="md:col-span-2 text-sm">
            <legend className="label">Invoice types that can suspend a subscription</legend>
            {["SUBSCRIPTION", "STANDARD", "DEPOSIT", "MILESTONE", "RECURRING"].map((purpose) => (
              <label key={purpose} className="mr-4"><input type="checkbox" name="eligiblePurposes" value={purpose} defaultChecked={(snapshot.policy?.eligiblePurposes ?? ["SUBSCRIPTION"]).includes(purpose)} /> {purpose}</label>
            ))}
          </fieldset>
          <button className="btn-primary md:col-span-2 w-fit" type="submit">Save policy</button>
        </form>
      ) : null}
    </div>
  );
}
