import { notFound } from "next/navigation";
import { componentAction, deliveryAction, internalApproveAction, linkOpportunityAction, opportunityStatusAction, quoteAction, scheduleAction, scheduleInvoiceAction } from "@/features/commercial/actions";
import { OPPORTUNITY_FLOW } from "@/lib/billing/commercial";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function OpportunityDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const [row, organizations] = await Promise.all([
    db.commercialOpportunity.findUnique({ where: { id }, include: { organization: true, components: true, schedule: { orderBy: { createdAt: "asc" } }, salesOwner: true, projectManager: true } }),
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!row) notFound();
  const statuses = [...OPPORTUNITY_FLOW, "ON_HOLD", "REJECTED", "CANCELLED"];
  return (
    <div>
      <PageTitle title={row.title} text={`${row.companyName} · ${row.kind === "CUSTOM_SAAS" ? "Custom SaaS" : "Custom project"}`} />
      <Alerts {...alerts} />
      <div className="mb-4 flex flex-wrap items-center gap-3"><StatusPill value={row.status} />{row.clientApprovedAt ? <span className="text-sm">Client approved {formatDate(row.clientApprovedAt)}</span> : null}{row.internalApprovedAt ? <span className="text-sm">Internal approval {formatDate(row.internalApprovedAt)}</span> : null}</div>
      <p className="mb-4 text-sm text-slate-600">{row.summary}</p>
      {row.requirements ? <p className="mb-4 whitespace-pre-wrap text-sm">{row.requirements}</p> : null}
      <p className="mb-6 text-sm text-slate-500">{row.category ? `${row.category} · ` : ""}{row.timeline ?? "No timeframe"} · budget range {row.budgetRange ?? "not stated"} · {row.email}</p>
      <form action={linkOpportunityAction} className="card mb-4 flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={row.id} />
        <label><span className="label">Client workspace</span>
          <select className="field" name="organizationId" defaultValue={row.organizationId ?? ""} required><option value="">Select</option>{organizations.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select>
        </label>
        <button className="btn-ghost" type="submit">Link client</button>
      </form>
      <form action={opportunityStatusAction} className="card mb-4 flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={row.id} />
        <label><span className="label">Status</span><select className="field" name="status" defaultValue={row.status}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        <button className="btn-navy" type="submit">Update status</button>
        <button className="btn-ghost" formAction={internalApproveAction} type="submit">Record internal approval</button>
      </form>
      <form action={quoteAction} className="card mb-4 grid gap-3 md:grid-cols-3">
        <input type="hidden" name="id" value={row.id} />
        <label><span className="label">Proposed price</span><input className="field" name="proposedPrice" defaultValue={row.proposedPrice?.toString() ?? ""} /></label>
        <label><span className="label">Tax percent</span><input className="field" name="taxPercent" defaultValue={String(row.taxBps / 100)} /></label>
        <label><span className="label">Discount</span><input className="field" name="discount" defaultValue={row.discount?.toString() ?? ""} /></label>
        <label><span className="label">Deposit</span><input className="field" name="deposit" defaultValue={row.depositRequired?.toString() ?? ""} /></label>
        <label><span className="label">Recurring fee</span><input className="field" name="recurringFee" defaultValue={row.recurringFee?.toString() ?? ""} /></label>
        <label><span className="label">Hosting fee</span><input className="field" name="hostingFee" defaultValue={row.hostingFee?.toString() ?? ""} /></label>
        <label><span className="label">Estimate valid until</span><input className="field" type="date" name="validUntil" defaultValue={row.estimateValidUntil ? row.estimateValidUntil.toISOString().slice(0, 10) : ""} /></label>
        <button className="btn-primary md:col-span-3" type="submit">Save quotation</button>
      </form>
      <form action={componentAction} className="card mb-4 grid gap-3 md:grid-cols-4">
        <input type="hidden" name="id" value={row.id} />
        <label><span className="label">Component</span><select className="field" name="kind">{["DISCOVERY", "DEVELOPMENT", "MILESTONE", "LICENCE", "HOSTING", "MAINTENANCE", "SUPPORT", "ENHANCEMENT"].map((kind) => <option key={kind}>{kind}</option>)}</select></label>
        <label className="md:col-span-2"><span className="label">Description</span><input className="field" name="description" required /></label>
        <label><span className="label">Amount</span><input className="field" name="amount" required /></label>
        <label><span className="label">Repeats</span><select className="field" name="billingInterval"><option value="">One time</option><option value="MONTHLY">Monthly</option><option value="ANNUAL">Yearly</option></select></label>
        <button className="btn-ghost" type="submit">Add component</button>
      </form>
      <ul className="mb-4 text-sm">{row.components.map((item) => <li key={item.id}>{item.kind} · {item.description} · {formatMoney(moneyToCents(item.amount.toString()))}{item.billingInterval ? ` / ${item.billingInterval === "ANNUAL" ? "year" : "month"}` : ""}</li>)}</ul>
      <form action={scheduleAction} className="card mb-4 grid gap-3 md:grid-cols-4">
        <input type="hidden" name="id" value={row.id} />
        <label><span className="label">Schedule</span><select className="field" name="kind"><option value="DEPOSIT">Deposit</option><option value="MILESTONE">Milestone</option><option value="RECURRING">Recurring</option></select></label>
        <label><span className="label">Label</span><input className="field" name="label" required /></label>
        <label><span className="label">Amount</span><input className="field" name="amount" required /></label>
        <label><span className="label">Due</span><input className="field" type="date" name="dueOn" /></label>
        <button className="btn-ghost" type="submit">Add schedule line</button>
      </form>
      <ul className="mb-4 space-y-2 text-sm">
        {row.schedule.map((item) => (
          <li key={item.id} className="card flex flex-wrap items-center justify-between gap-2">
            <span>{item.kind} · {item.label} · {formatMoney(moneyToCents(item.amount.toString()))} · {item.status}{item.dueOn ? ` · due ${formatDate(item.dueOn)}` : ""}</span>
            {item.invoiceId ? null : <form action={scheduleInvoiceAction}><input type="hidden" name="id" value={row.id} /><input type="hidden" name="scheduleId" value={item.id} /><button className="btn-ghost" type="submit">Issue invoice</button></form>}
          </li>
        ))}
      </ul>
      <form action={deliveryAction}><input type="hidden" name="id" value={row.id} /><button className="btn-primary" type="submit">Create delivery project</button></form>
      {row.projectId ? <p className="mt-3 text-sm">Delivery project is on record. It stays in planning until the status moves to in development.</p> : null}
    </div>
  );
}
