import { requestEmailVerification } from "@/features/authentication/actions";
import { organizationSettingsAction } from "@/features/portal/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";
import { mailStatus } from "@/server/services/identity";

export const dynamic = "force-dynamic";

export default async function PortalSettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const record = await db.user.findFirst({
    where: { id: user.id, organizationId: user.organizationId },
    include: { organization: { include: { setting: true } } },
  });
  const mail = mailStatus();
  return (
    <div>
      <PageTitle title="Settings" text="Account details for this workspace." />
      <Alerts {...alerts} />
      <article className="card max-w-xl space-y-2">
        <p><strong>{record?.name}</strong></p>
        <p className="text-sm text-slate-600">{record?.email}</p>
        <p className="text-sm text-slate-600">{record?.organization.name}</p>
        <p className="flex items-center gap-2 text-sm">Email <StatusPill value={record?.emailVerifiedAt ? "ACTIVE" : "WAITING"} /></p>
        {!mail.configured ? <p className="text-sm text-slate-600">SMTP_HOST and SMTP_FROM are not set, so a verification email is not sent. In development the confirmation link is shown on the next page.</p> : null}
        {!record?.emailVerifiedAt ? (
          <form action={requestEmailVerification}>
            <button className="btn-navy mt-3" type="submit">Create verification link</button>
          </form>
        ) : null}
      </article>
      <form action={organizationSettingsAction} className="card mt-4 max-w-xl space-y-3">
        <h2 className="font-bold">Organization settings</h2>
        <p className="text-sm text-slate-600">These values apply only to {record?.organization.name}. A custom domain can be stored later. It does not route this portal.</p>
        <label><span className="label">Timezone</span><input className="field" name="timezone" defaultValue={record?.organization.setting?.timezone ?? "Europe/London"} required /></label>
        <label><span className="label">Currency</span>
          <select className="field" name="currency" defaultValue={record?.organization.setting?.currency ?? "usd"}>
            <option value="usd">USD</option>
            <option value="gbp">GBP</option>
            <option value="eur">EUR</option>
          </select>
        </label>
        <button className="btn-primary" type="submit">Save organization settings</button>
      </form>
    </div>
  );
}
