import { inviteAction } from "@/features/portal/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function TeamPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const members = await db.user.findMany({
    where: { organizationId: user.organizationId, role: "CLIENT" },
    select: { id: true, name: true, email: true, status: true, canViewTime: true },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <PageTitle title="Team Members" text="People who can sign in to this organization. New members are client users only." />
      <Alerts {...alerts} />
      <ul className="space-y-2">
        {members.map((member) => (
          <li key={member.id} className="card flex items-center justify-between text-sm">
            <span><strong>{member.name}</strong><br />{member.email}{member.canViewTime ? " · time reports" : ""}</span>
            <StatusPill value={member.status} />
          </li>
        ))}
      </ul>
      <form action={inviteAction} className="card mt-6 grid gap-3 md:grid-cols-2">
        <label><span className="label">Name</span><input className="field" name="name" required /></label>
        <label><span className="label">Email</span><input className="field" name="email" type="email" required /></label>
        <label className="md:col-span-2"><span className="label">Role</span>
          <select className="field" name="accessRole" defaultValue="CLIENT_PROJECT_MEMBER">
            <option value="CLIENT_PROJECT_MEMBER">Project member</option>
            <option value="CLIENT_FINANCE">Finance user</option>
            <option value="CLIENT_ADMIN">Organization administrator</option>
          </select>
        </label>
        <button className="btn-primary" type="submit">Send invitation</button>
      </form>
    </div>
  );
}
