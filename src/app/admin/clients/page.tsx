import Link from "next/link";
import { createClientAction } from "@/features/clients/admin-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const alerts = await readAlerts(searchParams);
  const clients = await db.client.findMany({ include: { organization: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <PageTitle title="Clients" text="Each client is a tenant workspace with its own projects, invoices, and portal login." />
      <Alerts {...alerts} />
      {can(user.role, "clients:write") ? (
        <form action={createClientAction} className="card mb-6 grid gap-3 md:grid-cols-2">
          <label><span className="label">Company</span><input className="field" name="company" required /></label>
          <label><span className="label">Contact name</span><input className="field" name="name" required /></label>
          <label><span className="label">Email</span><input className="field" type="email" name="email" required /></label>
          <label><span className="label">Phone</span><input className="field" name="phone" /></label>
          <label className="md:col-span-2"><span className="label">Temporary password</span><input className="field" type="password" name="password" required minLength={10} /></label>
          <button className="btn-primary md:col-span-2" type="submit">Create client workspace</button>
        </form>
      ) : null}
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Company</th><th>Contact</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id} className="border-t border-slate-100">
                <td className="py-3 font-semibold"><Link className="text-aqua" href={`/admin/clients/${client.id}`}>{client.companyName}</Link></td>
                <td>{client.contactName}<br /><span className="text-slate-500">{client.email}</span></td>
                <td><StatusPill value={client.organization.status} /></td>
                <td>{formatDate(client.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {clients.length === 0 ? <p className="pt-3 text-sm text-slate-500">No clients yet.</p> : null}
      </div>
    </div>
  );
}
