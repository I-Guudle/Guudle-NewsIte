import { confirmMfaSetup, revokeSessions, startMfa, turnOffMfa } from "@/features/authentication/actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function AdminSecurityPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const query = await searchParams;
  const alerts = await readAlerts(Promise.resolve(query));
  const record = await db.user.findUnique({ where: { id: user.id }, include: { mfaFactor: true } });
  const setup = typeof query.setup === "string" ? query.setup : "";
  return (
    <div>
      <PageTitle title="Security" text="Sessions expire after 12 hours. Signing out revokes the current session. MFA is optional." />
      <Alerts {...alerts} />
      <article className="card max-w-xl space-y-3">
        <h2 className="font-bold">Authenticator app</h2>
        <p className="text-sm text-slate-600">The shared secret is encrypted before it is stored. A code is required at sign-in only after you confirm setup.</p>
        {setup ? <p className="break-all text-sm">Add this key to your app: {setup}</p> : null}
        <p className="text-sm">Status: {record?.mfaFactor?.confirmed ? "On" : "Off"}</p>
        <form action={startMfa}><button className="btn-navy" type="submit">Start setup</button></form>
        <form action={confirmMfaSetup} className="flex gap-2"><input className="field" name="code" placeholder="6-digit code" required /><button className="btn-primary" type="submit">Confirm</button></form>
        <form action={turnOffMfa} className="flex gap-2"><input className="field" name="code" placeholder="Code to turn off" required /><button className="btn-ghost" type="submit">Turn off</button></form>
        <form action={revokeSessions}><button className="btn-ghost" type="submit">Revoke other sessions</button></form>
      </article>
    </div>
  );
}
