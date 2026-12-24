import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { remainingTrial } from "@/lib/catalog/modules";
import { db } from "@/lib/db";
import { applicationAccess } from "@/server/services/trials";

export const dynamic = "force-dynamic";

export default async function PortalApplicationPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser(["CLIENT"]);
  const { slug } = await params;
  const application = await db.catalogueApplication.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!application) notFound();
  const access = await applicationAccess(user.organizationId, application.entitlementKey);
  if (!access.allowed) {
    return (
      <div>
        <h1 className="text-3xl font-extrabold text-navy">{application.name}</h1>
        <p className="mt-3 text-sm text-slate-600">{access.reason} Invoices, account settings, and support stay available.</p>
        <Link className="btn-primary mt-6 inline-flex" href="/portal/upgrade">Upgrade</Link>
      </div>
    );
  }
  const remaining = access.subscription.status === "TRIALING" ? remainingTrial(access.subscription.trialEndsAt) : null;
  return (
    <div>
      <h1 className="text-3xl font-extrabold text-navy">{application.name}</h1>
      <p className="mt-2 text-sm text-slate-600">{application.description}</p>
      {remaining ? <p className="mt-4 rounded-xl border border-aqua/30 bg-white px-3 py-2 text-sm text-navy">{remaining.label}. Access is checked on the server from the stored trial end time.</p> : null}
      <ul className="mt-6 space-y-2 text-sm text-slate-700">
        {application.features.map((feature) => <li key={feature}>{feature}</li>)}
      </ul>
    </div>
  );
}
