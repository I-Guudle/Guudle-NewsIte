import Link from "next/link";
import { PageTitle, StatusPill } from "@/components/ui";
import { listProjects } from "@/features/projects/queries";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function PortalProjects() {
  const user = await requireUser(["CLIENT"]);
  const projects = (await listProjects(user.organizationId)).filter((project) => project.status !== "DRAFT");
  return (
    <div>
      <PageTitle title="Projects" />
      <div className="space-y-2">
        {projects.map((project) => (
          <Link key={project.id} href={`/portal/projects/${project.id}`} className="card flex items-center justify-between">
            <span className="font-semibold">{project.name}<br /><span className="text-sm font-normal text-slate-500">Due {formatDate(project.dueDate)}</span></span>
            <StatusPill value={project.status} />
          </Link>
        ))}
        {projects.length === 0 ? <p className="text-sm text-slate-500">No projects have been shared with this workspace yet.</p> : null}
      </div>
    </div>
  );
}
