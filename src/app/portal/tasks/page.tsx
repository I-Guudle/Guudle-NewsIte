import { PageTitle, StatusPill } from "@/components/ui";
import { listTasks } from "@/features/tasks/queries";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utilities/format";
import { assertSameOrganization } from "@/server/policies/access";

export const dynamic = "force-dynamic";

export default async function PortalTasksPage() {
  const user = await requireUser(["CLIENT"]);
  const tasks = (await listTasks(user.organizationId)).filter((task) => task.clientVisible);
  for (const task of tasks) assertSameOrganization(user, task.project.organizationId);
  return (
    <div>
      <PageTitle title="Tasks" text="Tasks on projects in this workspace." />
      <ul className="space-y-2">
        {tasks.map((task) => (
          <li key={task.id} className="card flex items-center justify-between gap-3">
            <span>
              <strong>{task.title}</strong>
              <br />
              <span className="text-sm text-slate-500">{task.project.name}{task.dueDate ? ` · ${formatDate(task.dueDate)}` : ""}</span>
            </span>
            <StatusPill value={task.status} />
          </li>
        ))}
        {tasks.length === 0 ? <p className="text-sm text-slate-500">No tasks in this workspace yet.</p> : null}
      </ul>
    </div>
  );
}
