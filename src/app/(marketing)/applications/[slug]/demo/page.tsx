import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { InteractiveDemo } from "@/components/demos/screen";
import { demoGate, resolveDemo, type DemoSlug } from "@/lib/catalog/demo-registry";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ApplicationDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = resolveDemo(slug);
  const application = await db.catalogueApplication.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!application || !entry) notFound();
  const gate = demoGate({
    enabled: entry.enabled,
    demoAvailable: application.demoAvailable,
    demoAccess: application.demoAccess,
    maintenance: application.maintenance,
    signedIn: Boolean(await getSession()),
  });
  if (gate === "unavailable") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold text-navy">{application.name} demo</h1>
        <p className="mt-3 text-slate-600">The interactive demo for {application.name} is unavailable.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {application.trialAvailable ? <Link className="btn-primary" href={entry.trialPath}>Start 7-Day Free Trial</Link> : null}
          <Link className="btn-ghost" href="/pricing">View Plans</Link>
        </div>
      </div>
    );
  }
  if (gate === "maintenance") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold text-navy">{application.name}</h1>
        <p className="mt-3 text-slate-600">{application.name} is under maintenance. The demo is paused and existing subscriptions are unchanged.</p>
        <Link className="btn-ghost mt-6 inline-flex" href="/pricing">View Plans</Link>
      </div>
    );
  }
  if (gate === "sign-in") {
    redirect(`/login?next=${encodeURIComponent(entry.demoPath)}`);
  }
  return <InteractiveDemo slug={entry.slug as DemoSlug} />;
}
