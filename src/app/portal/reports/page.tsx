import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { isCollectible, moneyToCents, paidCentsFromPayments, periodBounds, type InvoiceStatus } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ClientReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const query = await searchParams;
  let error = "";
  let start = new Date();
  let end = new Date();
  try {
    const bounds = periodBounds(one(query.from), one(query.to));
    start = bounds.start;
    end = bounds.end;
  } catch (cause) {
    error = cause instanceof Error ? cause.message : "Enter a valid reporting period";
  }
  const organizationId = user.organizationId;
  const [projects, tasks, invoices, payments, tickets] = await Promise.all([
    db.project.groupBy({ by: ["status"], where: { organizationId, createdAt: { lte: end }, status: { not: "DRAFT" } }, _count: true }),
    db.task.count({ where: { clientVisible: true, status: "DONE", updatedAt: { gte: start, lte: end }, project: { organizationId } } }),
    db.invoice.findMany({ where: { organizationId, createdAt: { lte: end }, status: { not: "DRAFT" } }, include: { payments: true, creditNotes: true } }),
    db.payment.findMany({ where: { organizationId, status: "SUCCEEDED", createdAt: { gte: start, lte: end } } }),
    db.supportTicket.count({ where: { organizationId, createdAt: { gte: start, lte: end } } }),
  ]);
  const outstanding = invoices.filter((invoice) => isCollectible(invoice.status as InvoiceStatus)).reduce((sum, invoice) => {
    const credit = invoice.creditNotes.reduce((inner, note) => inner + moneyToCents(note.amount.toString()), 0);
    return sum + Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - credit);
  }, 0);
  const received = payments.reduce((sum, payment) => sum + moneyToCents(payment.amount.toString()), 0);
  return (
    <div>
      <PageTitle title="Reports" text="Figures are calculated for this organization and the selected period. Payments use payment dates. Balances use invoices that existed by the period end." />
      <form className="card mb-4 grid gap-3 md:grid-cols-3" method="get">
        <label><span className="label">From</span><input className="field" type="date" name="from" defaultValue={one(query.from) ?? ""} /></label>
        <label><span className="label">To</span><input className="field" type="date" name="to" defaultValue={one(query.to) ?? ""} /></label>
        <button className="btn-primary" type="submit">Apply period</button>
      </form>
      {error ? <p className="text-sm text-red-700">{error}</p> : <p className="mb-4 text-sm text-slate-500">{formatDate(start)} through {formatDate(end)}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <article className="card"><h2 className="font-bold">Payments received</h2><p className="mt-2 text-3xl font-extrabold">{formatMoney(received)}</p></article>
        <article className="card"><h2 className="font-bold">Outstanding</h2><p className="mt-2 text-3xl font-extrabold">{formatMoney(outstanding)}</p></article>
        <article className="card"><h2 className="font-bold">Shared tasks completed</h2><p className="mt-2 text-3xl font-extrabold">{tasks}</p></article>
        <article className="card"><h2 className="font-bold">Support tickets opened</h2><p className="mt-2 text-3xl font-extrabold">{tickets}</p></article>
      </div>
      <section className="card mt-4">
        <h2 className="font-bold">Projects</h2>
        <ul className="mt-2 text-sm">{projects.map((row) => <li key={row.status}>{row.status}: {row._count}</li>)}</ul>
        <Link className="mt-3 inline-block text-sm font-semibold text-aqua" href="/portal/time">Time reports, when your account is authorized</Link>
      </section>
    </div>
  );
}
