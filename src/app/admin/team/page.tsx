import { createTeamAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { readAlerts } from "@/lib/utilities/page";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TeamPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const alerts = await readAlerts(searchParams);
  const people = await db.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN", "STAFF"] } }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageTitle title="Team" text="Invitations create the account when the person chooses a password. Super admin is created by the seed." />
      <Alerts {...alerts} />
      <form action={createTeamAction} className="card mb-6 grid gap-3 md:grid-cols-2">
        <label><span className="label">Name</span><input className="field" name="name" required /></label>
        <label><span className="label">Email</span><input className="field" type="email" name="email" required /></label>
        <label><span className="label">Role</span>
          <select className="field" name="accessRole" defaultValue="DELIVERY_STAFF">
            <option value="DELIVERY_STAFF">Developer or delivery staff</option>
            <option value="PROJECT_MANAGER">Project manager</option>
            <option value="OPERATIONS_MANAGER">Operations manager</option>
            <option value="FINANCE_STAFF">Finance staff</option>
            <option value="FINANCE_MANAGER">Finance manager</option>
            <option value="SALES_MANAGER">Sales manager</option>
            <option value="SUPPORT_AGENT">Support agent</option>
            <option value="AUDITOR">Read-only auditor</option>
            {user.accessRole === "SUPER_ADMIN" ? <option value="SYSTEM_ADMINISTRATOR">System administrator</option> : null}
          </select>
        </label>
        <label><span className="label">Title</span><input className="field" name="title" /></label>
        <label><span className="label">Department</span><input className="field" name="department" /></label>
        <button className="btn-primary" type="submit">Add teammate</button>
      </form>
      <ul className="space-y-2 text-sm">
        {people.map((person) => (
          <li key={person.id} className="card flex items-center justify-between"><span>{person.name}<br /><span className="text-slate-500">{person.email} · {person.accessRole}</span></span><StatusPill value={person.status} /></li>
        ))}
      </ul>
    </div>
  );
}
