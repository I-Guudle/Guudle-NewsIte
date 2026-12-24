import { accountAction } from "@/features/portal/actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const record = await db.user.findFirst({ where: { id: user.id, organizationId: user.organizationId }, include: { organization: true } });
  return (
    <div>
      <PageTitle title="My Account" text={record?.organization.name} />
      <Alerts {...alerts} />
      <form action={accountAction} className="card max-w-xl space-y-3">
        <label><span className="label">Name</span><input className="field" name="name" defaultValue={record?.name ?? ""} required /></label>
        <p className="text-sm text-slate-600">{record?.email}</p>
        <button className="btn-primary" type="submit">Save name</button>
      </form>
    </div>
  );
}
