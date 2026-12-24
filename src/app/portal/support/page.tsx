import Link from "next/link";
import { portalTicketAction } from "@/features/support/portal-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function PortalTickets({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const tickets = await db.supportTicket.findMany({ where: { organizationId: user.organizationId }, orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageTitle title="Support" />
      <Alerts {...alerts} />
      <form action={portalTicketAction} className="card mb-6 space-y-3">
        <label><span className="label">Subject</span><input className="field" name="subject" required minLength={4} /></label>
        <label><span className="label">Priority</span><select className="field" name="priority" defaultValue="MEDIUM">{["LOW", "MEDIUM", "HIGH", "URGENT"].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span className="label">What do you need?</span><textarea className="field min-h-24" name="body" required minLength={4} /></label>
        <button className="btn-primary" type="submit">Send request</button>
      </form>
      <div className="space-y-2">
        {tickets.map((ticket) => (
          <Link key={ticket.id} href={`/portal/support/${ticket.id}`} className="card flex justify-between"><span className="font-semibold">{ticket.subject}</span><StatusPill value={ticket.status} /></Link>
        ))}
      </div>
    </div>
  );
}
