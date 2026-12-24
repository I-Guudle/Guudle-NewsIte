import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { executiveSnapshot } from "@/features/reporting/executive";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const finance = can(user.role, "finance:view", user.accessRole) || can(user.role, "invoices:write", user.accessRole);
  const query = await searchParams;
  const filters = {
    from: one(query.from),
    to: one(query.to),
    organizationId: one(query.organizationId),
    projectId: one(query.projectId),
    serviceId: one(query.serviceId),
    status: one(query.status),
  };
  const [organizations, projects, services] = await Promise.all([
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" } }),
    db.project.findMany({ orderBy: { name: "asc" }, take: 200 }),
    db.serviceOffering.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  let snapshot: Awaited<ReturnType<typeof executiveSnapshot>> | null = null;
  let error = "";
  try {
    snapshot = await executiveSnapshot(filters);
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "The report could not be calculated";
  }
  const cards = snapshot
    ? [
        ["Total clients", String(snapshot.clients)],
        ["Active projects", String(snapshot.activeProjects)],
        ["Pending tasks", String(snapshot.pendingTasks)],
        ["Overdue tasks", String(snapshot.overdueTasks)],
        ["Active subscriptions", String(snapshot.activeSubscriptions)],
        ...(finance ? [
          ["Monthly recurring revenue", formatMoney(snapshot.mrrCents)],
          ["Outstanding invoices", formatMoney(snapshot.outstanding)],
          ["Received payments", formatMoney(snapshot.received)],
          ["Overdue balances", formatMoney(snapshot.overdue)],
        ] as [string, string][] : []),
        ["Support requests in period", String(snapshot.tickets.length)],
      ]
    : [];
  return (
    <div>
      <PageTitle title="Executive dashboard" text="Counts and money are calculated from PostgreSQL for the selected period. Monthly recurring revenue uses active and trialing plan prices as of the period end. Invoice balances are the current balance on invoices created on or before that end." />
      <form className="card mb-6 grid gap-3 md:grid-cols-3" method="get">
        <label><span className="label">From</span><input className="field" type="date" name="from" defaultValue={filters.from ?? ""} /></label>
        <label><span className="label">To</span><input className="field" type="date" name="to" defaultValue={filters.to ?? ""} /></label>
        <label><span className="label">Client</span><select className="field" name="organizationId" defaultValue={filters.organizationId ?? ""}><option value="">All clients</option>{organizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select></label>
        <label><span className="label">Project</span><select className="field" name="projectId" defaultValue={filters.projectId ?? ""}><option value="">All projects</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
        <label><span className="label">Service</span><select className="field" name="serviceId" defaultValue={filters.serviceId ?? ""}><option value="">All services</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>
        <label><span className="label">Project status</span><select className="field" name="status" defaultValue={filters.status ?? ""}><option value="">Any status</option>{["DRAFT", "PLANNING", "ACTIVE", "ON_HOLD", "IN_REVIEW", "COMPLETED", "CANCELLED", "ARCHIVED"].map((status) => <option key={status}>{status}</option>)}</select></label>
        <button className="btn-primary md:col-span-3" type="submit">Apply filters</button>
      </form>
      {error ? <p className="mb-4 text-sm text-red-700" role="alert">{error}</p> : null}
      {snapshot ? <p className="mb-4 text-sm text-slate-500">Reporting period {formatDate(snapshot.start)} through {formatDate(snapshot.end)}. Payments received use payment dates inside that period. Other operational counts use records that existed by the period end.</p> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <article key={label} className="card">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-extrabold text-navy">{value}</p>
          </article>
        ))}
      </div>
      {snapshot ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <section className="card">
            <h2 className="font-bold">Project delivery</h2>
            <ul className="mt-3 text-sm">{snapshot.delivery.map((row) => <li key={row.status}>{row.status}: {row._count}</li>)}{snapshot.delivery.length === 0 ? <li>No projects match these filters.</li> : null}</ul>
          </section>
          <section className="card">
            <h2 className="font-bold">Upcoming deadlines</h2>
            <ul className="mt-3 text-sm">{snapshot.upcoming.map((item) => <li key={item.id}>{item.label} · {item.context} · {formatDate(item.when)}</li>)}{snapshot.upcoming.length === 0 ? <li>None in the 14 days after the period end.</li> : null}</ul>
          </section>
          <section className="card">
            <h2 className="font-bold">Recent activity</h2>
            <ul className="mt-3 text-sm">{snapshot.activities.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.actor?.name ?? "System"} · {item.action}</li>)}{snapshot.activities.length === 0 ? <li>No audit events in this period.</li> : null}</ul>
          </section>
        </div>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="btn-primary" href="/admin/clients">Client directory</Link>
        <Link className="btn-ghost" href="/admin/projects?view=kanban">Project board</Link>
        <Link className="btn-ghost" href="/admin/reports">Financial reports</Link>
      </div>
    </div>
  );
}
