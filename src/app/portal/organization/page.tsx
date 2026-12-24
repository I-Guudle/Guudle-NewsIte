import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function OrganizationPage() {
  const user = await requireUser(["CLIENT"]);
  const organization = await db.organization.findFirst({
    where: { id: user.organizationId, type: "CLIENT" },
    include: { client: { include: { contacts: true, accountManager: { select: { name: true } } } }, users: { select: { id: true, name: true, email: true, status: true } } },
  });
  return (
    <div>
      <PageTitle title="My Organization" text="Workspace profile for this organization." />
      <article className="card space-y-2">
        <h2 className="font-bold">{organization?.name}</h2>
        <p className="text-sm">{organization?.email ?? "No billing email recorded"} · {organization?.phone ?? "No phone recorded"}</p>
        {organization ? <StatusPill value={organization.status} /> : null}
        <p className="text-sm text-slate-600">Account manager: {organization?.client?.accountManager?.name ?? "Not assigned"}</p>
      </article>
      <section className="mt-6">
        <h2 className="font-bold">Contacts</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {organization?.client?.contacts.map((contact) => <li key={contact.id} className="card">{contact.name}{contact.role ? ` · ${contact.role}` : ""}{contact.email ? ` · ${contact.email}` : ""}</li>)}
          {organization?.client?.contacts.length === 0 ? <li>No extra contacts are recorded.</li> : null}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-bold">People in this workspace</h2>
        <ul className="mt-2 space-y-2 text-sm">{organization?.users.map((member) => <li key={member.id} className="card">{member.name} · {member.email} · {member.status}</li>)}</ul>
      </section>
    </div>
  );
}
