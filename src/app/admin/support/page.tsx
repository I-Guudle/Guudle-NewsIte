import Link from "next/link";
import { createTicketAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function TicketsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  const [tickets, orgs] = await Promise.all([
    db.supportTicket.findMany({ include: { organization: true }, orderBy: { updatedAt: "desc" }, take: 100 }),
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Support" text="Tickets belong to a client workspace. Clients see only their own thread. Public contact, quote, and consultation requests are listed under enquiries." />
      <p className="mb-4 text-sm"><Link className="font-semibold text-aqua" href="/admin/enquiries">Open enquiries</Link></p>
      <Alerts {...alerts} />
      <form action={createTicketAction} className="card mb-6 space-y-3">
        <label><span className="label">Client</span><select className="field" name="organizationId" required><option value="">Select</option>{orgs.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select></label>
        <label><span className="label">Subject</span><input className="field" name="subject" required minLength={4} /></label>
        <label><span className="label">Priority</span><select className="field" name="priority" defaultValue="MEDIUM">{["LOW", "MEDIUM", "HIGH", "URGENT"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span className="label">Details</span><textarea className="field min-h-24" name="body" required minLength={4} /></label>
        <button className="btn-primary" type="submit">Open ticket</button>
      </form>
      <div className="space-y-2">
        {tickets.map((ticket) => (
          <Link key={ticket.id} href={`/admin/support/${ticket.id}`} className="card flex items-center justify-between gap-3">
            <span><strong>{ticket.subject}</strong><br /><span className="text-sm text-slate-500">{ticket.organization.name} · {formatDate(ticket.createdAt)}</span></span>
            <span className="flex gap-2"><StatusPill value={ticket.priority} /><StatusPill value={ticket.status} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
