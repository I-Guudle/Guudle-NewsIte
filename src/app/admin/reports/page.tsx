import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { operationsReport } from "@/features/reporting/operations";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const query = await searchParams;
  const from = one(query.from);
  const to = one(query.to);
  let report: Awaited<ReturnType<typeof operationsReport>> | null = null;
  let error = "";
  try {
    report = await operationsReport(from, to);
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "The report could not be calculated";
  }
  const exportHref = `/admin/reports/export?from=${encodeURIComponent(from ?? "")}&to=${encodeURIComponent(to ?? "")}`;
  return (
    <div>
      <PageTitle title="Reports" text="Every figure uses the same period as the executive dashboard. Payments and time use dates inside the period. Balances, delivery, and overdue work use records that existed by the period end. Rejected timesheets are excluded. A labour cost rate is not stored, so client results show revenue and approved billable hours." />
      <form className="card mb-4 grid gap-3 md:grid-cols-3" method="get">
        <label><span className="label">From</span><input className="field" type="date" name="from" defaultValue={from ?? ""} /></label>
        <label><span className="label">To</span><input className="field" type="date" name="to" defaultValue={to ?? ""} /></label>
        <button className="btn-primary" type="submit">Apply period</button>
      </form>
      <p className="mb-4 text-sm"><Link className="font-semibold text-aqua" href="/admin/dashboard">Executive dashboard</Link> · <a className="font-semibold text-aqua" href={exportHref}>Download this period as CSV</a></p>
      {error ? <p className="text-sm text-red-700" role="alert">{error}</p> : null}
      {report ? (
        <>
          <p className="mb-4 text-sm text-slate-500">Reporting period {formatDate(report.start)} through {formatDate(report.end)}.</p>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <article className="card"><h2 className="font-bold">Payments received</h2><p className="mt-2 text-3xl font-extrabold">{formatMoney(report.received)}</p></article>
            <article className="card"><h2 className="font-bold">Outstanding balances</h2><p className="mt-2 text-3xl font-extrabold">{formatMoney(report.outstanding)}</p></article>
            <article className="card"><h2 className="font-bold">Billable hours</h2><p className="mt-2 text-3xl font-extrabold">{report.billableHours}</p><p className="text-sm text-slate-500">Non-billable {report.nonBillableHours}. Approved {report.approvedHours}.</p></article>
            <article className="card"><h2 className="font-bold">Task completion</h2><p className="mt-2 text-3xl font-extrabold">{report.completedTasks}</p><p className="text-sm text-slate-500">{report.openTasks} still open. {report.overdueTasks} overdue at the period end.</p></article>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <section className="card">
              <h2 className="font-bold">Project delivery</h2>
              <ul className="mt-2 text-sm">{report.projects.map((row) => <li key={row.status}>{row.status}: {row._count}</li>)}{report.projects.length === 0 ? <li>No projects existed by the period end.</li> : null}</ul>
            </section>
            <section className="card">
              <h2 className="font-bold">Invoice aging</h2>
              <ul className="mt-2 text-sm">
                <li>Not yet due: {formatMoney(report.aging.current)}</li>
                <li>1–30 days: {formatMoney(report.aging.d1)}</li>
                <li>31–60 days: {formatMoney(report.aging.d31)}</li>
                <li>61–90 days: {formatMoney(report.aging.d61)}</li>
                <li>Over 90 days: {formatMoney(report.aging.d91)}</li>
              </ul>
            </section>
            <section className="card">
              <h2 className="font-bold">Employee workload</h2>
              <ul className="mt-2 text-sm">{report.workload.map((row) => <li key={row.name}>{row.name}: {row.openTasks} open, {row.overdue} overdue, {row.hours} recorded</li>)}{report.workload.length === 0 ? <li>No staff accounts.</li> : null}</ul>
            </section>
            <section className="card">
              <h2 className="font-bold">Client revenue and billable hours</h2>
              <ul className="mt-2 text-sm">{report.clients.map((row) => <li key={row.name}>{row.name}: {formatMoney(row.cents)} received, {row.billableMinutes === 0 ? "0h" : `${Math.floor(row.billableMinutes / 60)}h ${row.billableMinutes % 60}m`} approved billable</li>)}{report.clients.length === 0 ? <li>No payments or approved billable time in this period.</li> : null}</ul>
            </section>
            <section className="card">
              <h2 className="font-bold">Subscriptions</h2>
              <p className="mt-2 text-sm">{report.subscriptionsStarted} started in the period. {report.activeSubscriptions} are currently active or trialing among subscriptions that existed by the period end. Status is the current record, not a historical snapshot.</p>
              <h3 className="mt-3 font-semibold">Renewals in the next 30 days</h3>
              <ul className="mt-2 text-sm">{report.renewals.map((row) => <li key={row.id}>{row.client} · {row.plan} · {formatDate(row.when)}</li>)}{report.renewals.length === 0 ? <li>None.</li> : null}</ul>
            </section>
            <section className="card">
              <h2 className="font-bold">Product and service sales</h2>
              <ul className="mt-2 text-sm">{report.sales.map((row) => <li key={row.name}>{row.name}: {row.count} engagement{row.count === 1 ? "" : "s"} started</li>)}{report.sales.length === 0 ? <li>No service engagements started in this period.</li> : null}</ul>
            </section>
            <section className="card lg:col-span-2">
              <h2 className="font-bold">Support response</h2>
              <p className="mt-2 text-sm">{report.tickets} request{report.tickets === 1 ? "" : "s"} opened. {report.unanswered} still {report.unanswered === 1 ? "has" : "have"} no client-visible reply. {report.averageReplyMs === null ? "Average first reply is not available." : `Average first client-visible reply: ${Math.round(report.averageReplyMs / 60000)} minutes.`}</p>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
