import { readNotificationAction } from "@/features/portal/actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const notes = await db.portalNotification.findMany({ where: { organizationId: user.organizationId }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div>
      <PageTitle title="Notifications" text="Activity recorded for this organization." />
      <Alerts {...alerts} />
      <ul className="space-y-2 text-sm">
        {notes.map((note) => (
          <li key={note.id} className="card">
            <strong>{note.title}</strong>
            <p className="mt-1">{note.body}</p>
            <p className="mt-1 text-slate-500">{formatDate(note.createdAt)}{note.readAt ? " · Read" : ""}</p>
            {!note.readAt ? <form action={readNotificationAction} className="mt-2"><input type="hidden" name="notificationId" value={note.id} /><button className="btn-ghost" type="submit">Mark read</button></form> : null}
          </li>
        ))}
        {notes.length === 0 ? <li>No notifications yet.</li> : null}
      </ul>
    </div>
  );
}
