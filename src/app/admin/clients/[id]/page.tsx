import Link from "next/link";
import { notFound } from "next/navigation";
import { contactAction, managerAction, organizationStatusAction } from "@/features/clients/operations-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { isCollectible, moneyToCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function ClientProfile({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const client = await db.client.findUnique({
    where: { id },
    include: {
      organization: { include: { subscriptions: { include: { plan: true }, orderBy: { createdAt: "desc" } }, engagements: { include: { serviceOffering: true } } } },
      contacts: { orderBy: { createdAt: "desc" } },
      accountManager: true,
      projects: { orderBy: { updatedAt: "desc" } },
      contracts: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!client) notFound();
  const [invoices, payments, documents, tickets, staff, suspensions, reviews, members] = await Promise.all([
    db.invoice.findMany({ where: { organizationId: client.organizationId }, include: { payments: true }, orderBy: { createdAt: "desc" } }),
    db.payment.findMany({ where: { organizationId: client.organizationId }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.document.findMany({ where: { organizationId: client.organizationId }, orderBy: { createdAt: "desc" } }),
    db.supportTicket.findMany({ where: { organizationId: client.organizationId }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN", "STAFF"] }, status: "ACTIVE" }, orderBy: { name: "asc" } }),
    db.serviceSuspension.findMany({ where: { organizationId: client.organizationId }, include: { subscription: { include: { plan: true } } }, orderBy: { createdAt: "desc" } }),
    db.accountReview.findMany({ where: { organizationId: client.organizationId }, orderBy: { createdAt: "desc" } }),
    db.organizationMembership.findMany({ where: { organizationId: client.organizationId }, include: { user: true } }),
  ]);
  const balances = new Map<string, number>();
  for (const invoice of invoices) {
    const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments));
    if (balance > 0 && isCollectible(invoice.status as InvoiceStatus)) {
      const currency = invoice.currency.toUpperCase();
      balances.set(currency, (balances.get(currency) ?? 0) + balance);
    }
  }
  const audits = await db.auditLog.findMany({ where: { entityId: { in: [client.id, client.organizationId, ...client.projects.map((project) => project.id)] } }, orderBy: { createdAt: "desc" }, take: 15 });
  return (
    <div>
      <PageTitle title={client.companyName} text={`${client.contactName} · ${client.email}`} />
      <Alerts {...alerts} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusPill value={client.organization.status} />
        <span className="text-sm text-slate-600">Manager: {client.accountManager?.name ?? "Unassigned"}</span>
      </div>
      {client.notes ? <p className="mb-4 text-sm text-slate-600">{client.notes}</p> : null}
      <div className="mb-6 flex flex-wrap gap-2">
        {(["ACTIVE", "TRIAL"] as const).map((status) => (
          <form key={status} action={organizationStatusAction}>
            <input type="hidden" name="organizationId" value={client.organizationId} />
            <input type="hidden" name="status" value={status} />
            <input type="hidden" name="back" value={`/admin/clients/${client.id}`} />
            <button className="btn-ghost" type="submit">{status === "ACTIVE" ? "Mark active" : "Mark trial"}</button>
          </form>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <form action={contactAction} className="card space-y-3">
          <h2 className="font-bold">Add contact</h2>
          <input type="hidden" name="clientId" value={client.id} />
          <label><span className="label">Name</span><input className="field" name="name" required /></label>
          <label><span className="label">Email</span><input className="field" type="email" name="email" /></label>
          <label><span className="label">Phone</span><input className="field" name="phone" /></label>
          <label><span className="label">Role</span><input className="field" name="role" /></label>
          <button className="btn-primary" type="submit">Save contact</button>
        </form>
        <form action={managerAction} className="card space-y-3">
          <h2 className="font-bold">Account manager</h2>
          <input type="hidden" name="clientId" value={client.id} />
          <label><span className="label">Teammate</span><select className="field" name="userId" required><option value="">Select</option>{staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
          <button className="btn-navy" type="submit">Assign</button>
          <ul className="text-sm">{client.contacts.map((contact) => <li key={contact.id}>{contact.name} · {contact.role || "Contact"} · {contact.email || contact.phone || "No details"}</li>)}</ul>
        </form>
      </div>
      <section className="mt-6">
        <h2 className="mb-2 font-bold">Projects</h2>
        <ul className="space-y-2 text-sm">{client.projects.map((project) => <li key={project.id} className="card"><Link className="font-semibold text-aqua" href={`/admin/projects/${project.id}`}>{project.name}</Link> · {project.status}</li>)}{client.projects.length === 0 ? <li>No projects yet.</li> : null}</ul>
      </section>
      <section className="mt-6">
        <h2 className="mb-2 font-bold">Outstanding by currency</h2>
        <p className="text-sm">{balances.size === 0 ? "No open balance." : [...balances.entries()].map(([currency, cents]) => formatMoney(cents, currency)).join(" · ")}</p>
        <h3 className="mt-4 mb-2 font-bold">People</h3>
        <ul className="text-sm">{members.map((member) => <li key={member.id}>{member.user.name} · {member.user.email} · {member.role}</li>)}</ul>
        <h3 className="mt-4 mb-2 font-bold">Suspension and review history</h3>
        <ul className="text-sm">
          {suspensions.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.subscription?.plan.name ?? item.scope} · {item.status} · {item.reason}</li>)}
          {reviews.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.kind} · {item.status} · {item.reason}</li>)}
          {suspensions.length === 0 && reviews.length === 0 ? <li>No suspension or termination history.</li> : null}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="mb-2 font-bold">Invoices and payments</h2>
        <ul className="space-y-2 text-sm">
          {invoices.map((invoice) => <li key={invoice.id} className="card flex justify-between"><Link className="text-aqua" href={`/admin/invoices/${invoice.id}`}>{invoice.number}</Link><span>{invoice.status} · {formatMoney(moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments))}</span></li>)}
          {payments.map((payment) => <li key={payment.id} className="text-slate-600">{formatDate(payment.createdAt)} · {payment.status} · {formatMoney(moneyToCents(payment.amount.toString()))}</li>)}
        </ul>
      </section>
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 font-bold">Contracts and documents</h2>
          <ul className="space-y-2 text-sm">{client.contracts.map((contract) => <li key={contract.id} className="card">{contract.kind} · {contract.title} · {contract.status} · {formatDate(contract.endsOn)}</li>)}{documents.map((document) => <li key={document.id}>{document.name} · v{document.version}</li>)}</ul>
        </div>
        <div>
          <h2 className="mb-2 font-bold">Services, subscriptions, and support</h2>
          <ul className="space-y-2 text-sm">
            {client.organization.engagements.map((item) => <li key={item.id}>{item.serviceOffering.name} · {item.status}</li>)}
            {client.organization.subscriptions.map((item) => <li key={item.id}>{item.plan.name} · {item.status} · renews {formatDate(item.currentPeriodEnd)}</li>)}
            {tickets.map((ticket) => <li key={ticket.id}><Link className="text-aqua" href={`/admin/support/${ticket.id}`}>{ticket.subject}</Link> · {ticket.status}</li>)}
          </ul>
        </div>
      </section>
      <section className="mt-6">
        <h2 className="mb-2 font-bold">Activity</h2>
        <ul className="text-sm">{audits.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.action}</li>)}{audits.length === 0 ? <li>No audit events for this client yet.</li> : null}</ul>
      </section>
    </div>
  );
}
