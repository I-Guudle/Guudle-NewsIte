import { PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const logs = await db.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div>
      <PageTitle title="Audit" text="Security-relevant changes recorded with the acting user." />
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">When</th><th>Actor</th><th>Action</th><th>Record</th></tr></thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-t border-slate-100">
                <td className="py-2">{formatDate(log.createdAt)}</td>
                <td>{log.actor?.email ?? "system"}</td>
                <td>{log.action}</td>
                <td>{log.entityType} {log.entityId}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
