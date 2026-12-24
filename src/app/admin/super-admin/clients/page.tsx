import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SuperClientsPage() {
  const clients = await db.client.findMany({ include: { organization: true }, orderBy: { companyName: "asc" }, take: 100 });
  return (
    <div>
      <PageTitle title="Clients" text="Each row is a client organization. Open the profile for invoices, subscriptions, and notes." />
      <ul className="space-y-2 text-sm">{clients.map((client) => <li key={client.id} className="card"><Link className="font-semibold text-aqua" href={`/admin/clients/${client.id}`}>{client.companyName}</Link> · {client.organization.status} · {client.email}</li>)}</ul>
    </div>
  );
}
