import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SuperSettingsPage() {
  const policy = await db.billingPolicy.findUnique({ where: { id: "default" } });
  return (
    <div>
      <PageTitle title="Settings" text="Billing enforcement and retention are configured values. Customer deletion stays off unless a later authorized process changes that policy." />
      <div className="card text-sm">
        <p>Grace days: {policy?.graceDays ?? 7}</p>
        <p>Warning days: {policy?.warningDays ?? 2}</p>
        <p>Termination notice days: {policy?.terminationNoticeDays ?? 14}</p>
        <p>Suspension scope: {policy?.suspendScope ?? "SUBSCRIPTION"}</p>
        <p>Financial retention years: {policy?.financialRetentionYears ?? 7}</p>
        <p>Customer deletion allowed: {policy?.customerDeletionAllowed ? "Yes" : "No"}</p>
        <Link className="btn-navy mt-4 inline-flex" href="/admin/super-admin">Edit billing policy</Link>
      </div>
    </div>
  );
}
