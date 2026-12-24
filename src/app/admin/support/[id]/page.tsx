import { notFound } from "next/navigation";
import { commentAction, ticketStatusAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function TicketDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const ticket = await db.supportTicket.findUnique({
    where: { id },
    include: { organization: true, createdBy: true, comments: { include: { author: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!ticket) notFound();
  return (
    <div>
      <PageTitle title={ticket.subject} text={`${ticket.organization.name} · opened by ${ticket.createdBy.name}`} />
      <Alerts {...alerts} />
      <div className="mb-4 flex gap-2"><StatusPill value={ticket.status} /><StatusPill value={ticket.priority} /></div>
      <p className="card mb-4 whitespace-pre-wrap text-sm">{ticket.body}</p>
      <form action={ticketStatusAction} className="mb-6 flex gap-2">
        <input type="hidden" name="ticketId" value={ticket.id} />
        <select className="field max-w-xs" name="status" defaultValue={ticket.status}>{["OPEN", "IN_PROGRESS", "WAITING", "RESOLVED", "CLOSED"].map((status) => <option key={status}>{status}</option>)}</select>
        <button className="btn-ghost" type="submit">Update status</button>
      </form>
      <ul className="space-y-2">
        {ticket.comments.map((comment) => (
          <li key={comment.id} className="card text-sm"><strong>{comment.author.name}</strong> · {formatDate(comment.createdAt)}{comment.internal ? " · Internal note" : ""}<p className="mt-1 whitespace-pre-wrap">{comment.body}</p></li>
        ))}
      </ul>
      <form action={commentAction} className="card mt-4 space-y-3">
        <input type="hidden" name="ticketId" value={ticket.id} />
        <label><span className="label">Reply</span><textarea className="field min-h-24" name="body" required /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="internal" value="yes" /> Internal note, hidden from the client</label>
        <button className="btn-primary" type="submit">Add comment</button>
      </form>
    </div>
  );
}
