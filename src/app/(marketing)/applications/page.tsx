import Link from "next/link";
import { resolveDemo } from "@/lib/catalog/demo-registry";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const applications = await db.catalogueApplication.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }] });
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua">Application catalogue</p>
      <h1 className="mt-3 text-4xl font-extrabold text-navy">Every GUUDLE application</h1>
      <p className="mt-3 max-w-2xl text-slate-600">Published applications are loaded from the database. A demo opens that application, and a trial starts only after the server creates the trial record.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {applications.map((application) => (
          <article key={application.id} className="card flex flex-col">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{application.featured ? "Featured · " : ""}{application.category}</p>
            <h2 className="mt-1 text-xl font-bold text-navy">{application.name}</h2>
            <p className="mt-2 flex-1 text-sm text-slate-600">{application.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link className="btn-ghost" href={`/applications/${application.slug}`}>Explore Features</Link>
              {application.demoAvailable && application.demoAccess !== "DISABLED" && !application.maintenance && resolveDemo(application.slug)?.enabled ? <Link className="btn-ghost" href={resolveDemo(application.slug)!.demoPath}>View Demo</Link> : <span className="text-sm text-slate-500">{application.maintenance ? "Demo paused for maintenance" : "Demo unavailable"}</span>}
              {application.trialAvailable ? <Link className="btn-primary" href={`/trial/${application.slug}`}>Start {application.trialDays}-Day Free Trial</Link> : null}
              <Link className="btn-navy" href="/pricing">View Pricing</Link>
            </div>
          </article>
        ))}
      </div>
      {applications.length === 0 ? <p className="mt-6 text-sm text-slate-600">No applications are published yet.</p> : null}
    </div>
  );
}
