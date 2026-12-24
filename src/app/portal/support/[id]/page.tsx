import { notFound } from "next/navigation";
import { portalCloseTicketAction, portalCommentAction } from "@/features/support/portal-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function PortalTicket({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const ticket = await db.supportTicket.findFirst({
    where: { id, organizationId: user.organizationId },
    include: { comments: { include: { author: true }, orderBy: { createdAt: "asc" } } },
  });
  if (!ticket) notFound();
  return (
    <div>
      <PageTitle title={ticket.subject} />
      <Alerts {...alerts} />
      <StatusPill value={ticket.status} />
      <p className="card mt-4 whitespace-pre-wrap text-sm">{ticket.body}</p>
      <ul className="mt-4 space-y-2">
        {ticket.comments.filter((comment) => !comment.internal).map((comment) => <li key={comment.id} className="card text-sm"><strong>{comment.author.name}</strong> · {formatDate(comment.createdAt)}<p className="mt-1 whitespace-pre-wrap">{comment.body}</p></li>)}
      </ul>
      <form action={portalCommentAction} className="card mt-4 space-y-3">
        <input type="hidden" name="ticketId" value={ticket.id} />
        <label><span className="label">Comment</span><textarea className="field" name="body" required /></label>
        <button className="btn-primary" type="submit">Send</button>
      </form>
      {ticket.status !== "CLOSED" ? (
        <form action={portalCloseTicketAction} className="mt-3"><input type="hidden" name="ticketId" value={ticket.id} /><button className="btn-ghost" type="submit">Close request</button></form>
      ) : null}
    </div>
  );
}
