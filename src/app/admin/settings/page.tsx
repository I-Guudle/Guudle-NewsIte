import Link from "next/link";
import { platformSettingsAction } from "@/features/clients/operations-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripeStatus } from "@/lib/stripe";
import { mailStatus } from "@/server/services/identity";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const alerts = await readAlerts(searchParams);
  const settings = await db.platformSetting.findUnique({ where: { id: "platform" } });
  let database = "down";
  try {
    await db.$queryRaw`SELECT 1`;
    database = "up";
  } catch {
    database = "down";
  }
  const stripe = stripeStatus();
  const mail = mailStatus();
  return (
    <div>
      <PageTitle title="Settings" text="Credential presence is shown as yes or no. Secret values are never displayed." />
      <Alerts {...alerts} />
      <ul className="space-y-3">
        <li className="card flex items-center justify-between">PostgreSQL <StatusPill value={database === "up" ? "ACTIVE" : "FAILED"} /></li>
        <li className="card flex items-center justify-between">Stripe checkout key <StatusPill value={stripe.checkout ? "ACTIVE" : "FAILED"} /></li>
        <li className="card flex items-center justify-between">Stripe webhook secret <StatusPill value={stripe.webhooks ? "ACTIVE" : "FAILED"} /></li>
        <li className="card flex items-center justify-between">SMTP <StatusPill value={mail.configured ? "ACTIVE" : "FAILED"} /></li>
      </ul>
      {!stripe.checkout || !stripe.webhooks ? <p className="mt-4 text-sm text-slate-600">Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET to enable checkout, subscription changes in Stripe, the billing portal, and verified payment webhooks.</p> : null}
      {!mail.configured ? <p className="mt-2 text-sm text-slate-600">Set SMTP_HOST and SMTP_FROM before password reset or verification email can be sent. The product does not pretend those emails were delivered.</p> : null}
      <form action={platformSettingsAction} className="card mt-6 max-w-xl space-y-3">
        <h2 className="font-bold">Retention and reminders</h2>
        <label><span className="label">Data retention days</span><input className="field" name="retentionDays" type="number" min={30} max={3650} defaultValue={settings?.retentionDays ?? 365} /></label>
        <label><span className="label">Renewal reminder days</span><input className="field" name="renewalReminderDays" type="number" min={1} max={180} defaultValue={settings?.renewalReminderDays ?? 30} /></label>
        <label><span className="label">Assignment notices</span><select className="field" name="notifyOnAssignment" defaultValue={settings?.notifyOnAssignment === false ? "no" : "yes"}><option value="yes">Record that assignment notices are enabled</option><option value="no">Do not flag assignment notices</option></select></label>
        <p className="text-sm text-slate-600">Email is not sent until SMTP is configured. This preference is stored for when delivery exists.</p>
        <button className="btn-navy" type="submit">Save settings</button>
      </form>
      <p className="mt-6 text-sm"><Link className="font-semibold text-aqua" href="/admin/audit-logs">Audit log</Link> · <Link className="font-semibold text-aqua" href="/admin/enquiries">Public enquiries</Link></p>
    </div>
  );
}
