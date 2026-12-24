import { PageTitle } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function SuperAuditPage() {
  const [audits, events] = await Promise.all([
    db.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 40 }),
    db.accountLifecycleEvent.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" }, take: 40 }),
  ]);
  return (
    <div>
      <PageTitle title="Audit logs" text="Administrative actions and account lifecycle events are appended. They are not overwritten when a status changes." />
      <section className="card mb-4"><h2 className="font-bold">Lifecycle</h2><ul className="mt-2 space-y-2 text-sm">{events.map((event) => <li key={event.id}>{formatDate(event.createdAt)} · {event.organization.name} · {event.kind} · {event.status} · {event.reason}</li>)}{events.length === 0 ? <li>No lifecycle events yet.</li> : null}</ul></section>
      <section className="card"><h2 className="font-bold">Audit</h2><ul className="mt-2 space-y-2 text-sm">{audits.map((item) => <li key={item.id}>{formatDate(item.createdAt)} · {item.actor?.name ?? "System"} · {item.action} · {item.entityType}</li>)}</ul></section>
    </div>
  );
}
