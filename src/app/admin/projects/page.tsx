import Link from "next/link";
import { createProjectAction } from "@/features/clients/admin-actions";
import { Alerts, Breadcrumbs, EmptyState, PageTitle, Pagination, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import type { ProjectStatus } from "@prisma/client";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const alerts = await readAlerts(Promise.resolve(query));
  const kanban = query.view === "kanban";
  const page = Math.min(1000, Math.max(1, Number(query.page) || 1));
  const pageSize = 20;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 80) : "";
  const status = typeof query.status === "string" ? query.status : "";
  const statuses = ["DRAFT", "PLANNING", "ACTIVE", "ON_HOLD", "IN_REVIEW", "COMPLETED", "CANCELLED", "ARCHIVED"];
  const where = {
    ...(statuses.includes(status) ? { status: status as ProjectStatus } : {}),
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
  };
  const [projects, total, orgs] = await Promise.all([
    db.project.findMany({ where, include: { organization: { select: { name: true } } }, orderBy: { updatedAt: "desc" }, skip: (page - 1) * pageSize, take: pageSize }),
    db.project.count({ where }),
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);
  const pageHref = (next: number) => `/admin/projects?page=${next}${q ? `&q=${encodeURIComponent(q)}` : ""}${status ? `&status=${status}` : ""}`;
  return (
    <div>
      <Breadcrumbs items={[{ href: "/admin/dashboard", label: "Overview" }, { label: "Projects" }]} />
      <PageTitle title="Projects" text="Delivery work is stored against the client workspace that will see it in the portal." />
      <Alerts {...alerts} />
      <form action={createProjectAction} className="card mb-6 grid gap-3 md:grid-cols-2">
        <label className="md:col-span-2"><span className="label">Client</span>
          <select className="field" name="organizationId" required>
            <option value="">Select a client</option>
            {orgs.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}
          </select>
        </label>
        <label><span className="label">Project name</span><input className="field" name="name" required /></label>
        <label><span className="label">Budget</span><input className="field" name="budget" placeholder="15000.00" /></label>
        <label><span className="label">Due date</span><input className="field" type="date" name="dueDate" /></label>
        <label className="md:col-span-2"><span className="label">Description</span><textarea className="field" name="description" /></label>
        <button className="btn-primary" type="submit">Create project</button>
      </form>
      <form className="card mb-4 grid gap-3 md:grid-cols-4" method="get">
        <label><span className="label">Search</span><input className="field" name="q" defaultValue={q} placeholder="Project name" /></label>
        <label><span className="label">Status</span>
          <select className="field" name="status" defaultValue={status}><option value="">Any</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select>
        </label>
        <div className="flex items-end gap-2 md:col-span-2">
          <button className="btn-primary" type="submit">Filter</button>
          <Link className="btn-ghost" href="/admin/projects">Table</Link>
          <Link className="btn-ghost" href="/admin/projects?view=kanban">Kanban</Link>
        </div>
      </form>
      {kanban ? (
        <div className="grid gap-3 md:grid-cols-4">
          {["DRAFT", "PLANNING", "ACTIVE", "ON_HOLD", "IN_REVIEW", "COMPLETED", "CANCELLED", "ARCHIVED"].map((status) => (
            <section key={status} className="card">
              <h2 className="text-sm font-bold">{status}</h2>
              <ul className="mt-2 space-y-2 text-sm">{projects.filter((project) => project.status === status).map((project) => <li key={project.id}><Link className="text-aqua" href={`/admin/projects/${project.id}`}>{project.name}</Link><br />{project.organization.name}</li>)}</ul>
            </section>
          ))}
        </div>
      ) : null}
      {!kanban && projects.length === 0 ? <EmptyState title="No projects match" text="Change the search or status filter, or create a project for a client workspace." /> : null}
      {!kanban && projects.length > 0 ? <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Project</th><th>Client</th><th>Status</th><th>Due</th></tr></thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id} className="border-t border-slate-100">
                <td className="py-3"><Link className="font-semibold text-aqua" href={`/admin/projects/${project.id}`}>{project.name}</Link></td>
                <td>{project.organization.name}</td>
                <td><StatusPill value={project.status} /></td>
                <td>{formatDate(project.dueDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div> : null}
      {!kanban ? <Pagination page={page} pageSize={pageSize} total={total} href={pageHref} /> : null}
    </div>
  );
}
