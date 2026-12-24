import { notFound } from "next/navigation";
import { PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

function hours(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default async function TimeReportsPage() {
  const user = await requireUser(["CLIENT"]);
  const record = await db.user.findFirst({ where: { id: user.id, organizationId: user.organizationId }, select: { canViewTime: true } });
  if (!record?.canViewTime) notFound();
  const entries = await db.timeEntry.findMany({
    where: { approvalStatus: "APPROVED", billable: true, project: { organizationId: user.organizationId } },
    include: { project: { select: { name: true } }, user: { select: { name: true } } },
    orderBy: { workDate: "desc" },
    take: 200,
  });
  const minutes = entries.reduce((sum, entry) => sum + entry.minutes, 0);
  return (
    <div>
      <PageTitle title="Time Reports" text="Approved billable hours for this organization. Internal notes and cost rates are not included." />
      <p className="mb-4 text-sm">Approved billable time: {hours(minutes)}</p>
      <ul className="space-y-2 text-sm">
        {entries.map((entry) => <li key={entry.id} className="card">{formatDate(entry.workDate)} · {entry.project.name} · {entry.user.name} · {hours(entry.minutes)}</li>)}
        {entries.length === 0 ? <li>No approved billable time is recorded.</li> : null}
      </ul>
    </div>
  );
}
