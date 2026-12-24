import { passwordAction } from "@/features/portal/actions";
import { confirmMfaSetup, requestEmailVerification, revokeSessions, startMfa, turnOffMfa } from "@/features/authentication/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { readAlerts } from "@/lib/utilities/page";
import { mailStatus } from "@/server/services/identity";

export const dynamic = "force-dynamic";

export default async function SecurityPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const record = await db.user.findFirst({ where: { id: user.id, organizationId: user.organizationId }, include: { mfaFactor: true } });
  const setup = typeof (await searchParams).setup === "string" ? (await searchParams).setup : "";
  const mail = mailStatus();
  return (
    <div>
      <PageTitle title="Security" text="Sign-in uses an httpOnly session cookie. Password changes require the current password." />
      <Alerts {...alerts} />
      <article className="card mb-4 max-w-xl">
        <p className="flex items-center gap-2 text-sm">Email <StatusPill value={record?.emailVerifiedAt ? "ACTIVE" : "WAITING"} /></p>
        {!mail.configured ? <p className="mt-2 text-sm text-slate-600">SMTP is not configured, so a verification email is not sent.</p> : null}
        {!record?.emailVerifiedAt ? <form action={requestEmailVerification} className="mt-3"><button className="btn-navy" type="submit">Create verification link</button></form> : null}
      </article>
      <form action={passwordAction} className="card max-w-xl space-y-3">
        <label><span className="label">Current password</span><input className="field" name="current" type="password" required /></label>
        <label><span className="label">New password</span><input className="field" name="next" type="password" minLength={10} required /></label>
        <button className="btn-primary" type="submit">Update password</button>
      </form>
      <article className="card mt-4 max-w-xl space-y-3">
        <h2 className="font-bold">Authenticator app</h2>
        <p className="text-sm text-slate-600">MFA is optional. The shared secret is stored encrypted. Enter a current code to turn it on or off.</p>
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
