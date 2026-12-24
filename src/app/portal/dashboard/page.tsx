import Link from "next/link";
import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isCollectible, moneyToCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function PortalHome() {
  const user = await requireUser(["CLIENT"]);
  const organizationId = user.organizationId;
  const [organization, projects, tasks, milestones, comments, invoices, payments, subscriptions, proposals, contracts, tickets] = await Promise.all([
    db.organization.findFirst({ where: { id: organizationId, type: "CLIENT" }, include: { setting: true } }),
    db.project.findMany({ where: { organizationId, status: { notIn: ["DRAFT", "ARCHIVED"] } }, include: { tasks: { where: { clientVisible: true }, select: { status: true } } }, orderBy: { updatedAt: "desc" } }),
    db.task.findMany({ where: { clientVisible: true, status: { not: "DONE" }, project: { organizationId } }, include: { project: { select: { name: true } } }, orderBy: { dueDate: "asc" }, take: 6 }),
    db.milestone.findMany({ where: { completed: false, project: { organizationId, status: { notIn: ["DRAFT", "ARCHIVED"] } } }, include: { project: { select: { name: true } } }, orderBy: { dueDate: "asc" }, take: 6 }),
    db.taskComment.findMany({ where: { visibility: "CLIENT", task: { clientVisible: true, project: { organizationId } } }, include: { author: { select: { name: true } }, task: { select: { title: true, projectId: true } } }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.invoice.findMany({ where: { organizationId, status: { not: "DRAFT" } }, include: { payments: true, creditNotes: true }, orderBy: { createdAt: "desc" } }),
    db.payment.findMany({ where: { organizationId, status: "SUCCEEDED" }, include: { invoice: { select: { number: true } } }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.subscription.findMany({ where: { organizationId }, include: { plan: true }, orderBy: { createdAt: "desc" } }),
    db.contract.findMany({ where: { organizationId, clientVisible: true, kind: { in: ["ESTIMATE", "PROPOSAL"] }, status: "DRAFT" }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.contract.findMany({ where: { organizationId, clientVisible: true, kind: { notIn: ["ESTIMATE", "PROPOSAL"] }, endsOn: { not: null } }, orderBy: { endsOn: "asc" }, take: 5 }),
    db.supportTicket.groupBy({ by: ["status"], where: { organizationId }, _count: true }),
  ]);
  const timeZone = organization?.setting?.timezone || "Europe/London";
  const balanceOf = (invoice: (typeof invoices)[number]) => {
    const credit = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
    return Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - credit);
  };
  const unpaid = invoices.filter((invoice) => isCollectible(invoice.status as InvoiceStatus) && balanceOf(invoice) > 0);
  return (
    <div>
      <PageTitle title={organization?.name ?? "Workspace"} text="This dashboard shows records for your organization only." />
      <div className="grid gap-4 md:grid-cols-4">
        <article className="card"><p className="text-xs uppercase text-slate-500">Active projects</p><p className="text-2xl font-extrabold">{projects.filter((project) => project.status === "ACTIVE").length}</p></article>
        <article className="card"><p className="text-xs uppercase text-slate-500">Outstanding tasks</p><p className="text-2xl font-extrabold">{tasks.length}</p></article>
        <article className="card"><p className="text-xs uppercase text-slate-500">Unpaid invoices</p><p className="text-2xl font-extrabold">{formatMoney(unpaid.reduce((sum, invoice) => sum + balanceOf(invoice), 0))}</p></article>
        <article className="card"><p className="text-xs uppercase text-slate-500">Pending proposals</p><p className="text-2xl font-extrabold">{proposals.length}</p></article>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card">
          <h2 className="font-bold">Project progress</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {projects.map((project) => {
              const total = project.tasks.length;
              const done = project.tasks.filter((task) => task.status === "DONE").length;
              const percent = total === 0 ? 0 : Math.round((done / total) * 100);
              return <li key={project.id}><Link className="font-semibold text-navy" href={`/portal/projects/${project.id}`}>{project.name}</Link> · {percent}% of shared tasks · {project.status}</li>;
            })}
            {projects.length === 0 ? <li>No shared projects yet.</li> : null}
          </ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Upcoming milestones</h2>
          <ul className="mt-3 text-sm">{milestones.map((item) => <li key={item.id}>{item.title} · {item.project.name} · {formatDate(item.dueDate, timeZone)}</li>)}{milestones.length === 0 ? <li>None scheduled.</li> : null}</ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Outstanding tasks</h2>
          <ul className="mt-3 text-sm">{tasks.map((task) => <li key={task.id}>{task.title} · {task.project.name}{task.dueDate ? ` · ${formatDate(task.dueDate, timeZone)}` : ""}</li>)}{tasks.length === 0 ? <li>No open shared tasks.</li> : null}</ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Recent project activity</h2>
          <ul className="mt-3 text-sm">{comments.map((comment) => <li key={comment.id}>{formatDate(comment.createdAt, timeZone)} · {comment.author.name} on {comment.task.title}</li>)}{comments.length === 0 ? <li>No shared comments yet.</li> : null}</ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Current subscriptions</h2>
          <ul className="mt-3 text-sm">{subscriptions.map((item) => <li key={item.id} className="flex items-center justify-between gap-2"><span>{item.plan.name}</span><StatusPill value={item.status} /></li>)}{subscriptions.length === 0 ? <li>No subscription is assigned.</li> : null}</ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Recent payments</h2>
          <ul className="mt-3 text-sm">{payments.map((payment) => <li key={payment.id}>{formatDate(payment.createdAt, timeZone)} · {formatMoney(moneyToCents(payment.amount.toString()))} · {payment.invoice?.number ?? "Unallocated"}</li>)}{payments.length === 0 ? <li>No successful payments yet.</li> : null}</ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Pending proposals</h2>
          <ul className="mt-3 text-sm">{proposals.map((item) => <li key={item.id}><Link className="font-semibold" href="/portal/proposals">{item.title}</Link> · {item.kind}</li>)}{proposals.length === 0 ? <li>None waiting for approval.</li> : null}</ul>
        </section>
        <section className="card">
          <h2 className="font-bold">Contract renewal dates</h2>
          <ul className="mt-3 text-sm">{contracts.map((item) => <li key={item.id}>{item.title} · {formatDate(item.endsOn, timeZone)}</li>)}{contracts.length === 0 ? <li>No renewal date is recorded.</li> : null}</ul>
        </section>
        <section className="card lg:col-span-2">
          <h2 className="font-bold">Support ticket status</h2>
          <ul className="mt-3 text-sm">{tickets.map((row) => <li key={row.status}>{row.status}: {row._count}</li>)}{tickets.length === 0 ? <li>No tickets.</li> : null}</ul>
          <Link className="btn-primary mt-4" href="/portal/support">New support ticket</Link>
        </section>
      </div>
    </div>
  );
}
