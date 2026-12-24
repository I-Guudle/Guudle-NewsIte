import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function UsersAndRolesPage() {
  const users = await db.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN", "STAFF"] } }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageTitle title="Users and roles" text="Privileged roles are assigned here by people who already hold users.manage. A staff URL cannot grant that permission." />
      <ul className="space-y-2 text-sm">{users.map((user) => <li key={user.id} className="card">{user.name} · {user.email} · {user.accessRole} · {user.status}</li>)}</ul>
      <Link className="btn-ghost mt-4 inline-flex" href="/admin/team">Manage team</Link>
    </div>
  );
}
