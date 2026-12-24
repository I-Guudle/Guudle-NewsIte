import { PageTitle, StatusPill } from "@/components/ui";
import { listTasks } from "@/features/tasks/queries";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function AdminTasksPage() {
  const tasks = await listTasks();
  return (
    <div>
      <PageTitle title="Tasks" text="Tasks across client projects. New tasks are added from the project page." />
      <ul className="space-y-2">
        {tasks.map((task) => (
          <li key={task.id} className="card flex items-center justify-between gap-3">
            <span>
              <strong>{task.title}</strong>
              <br />
              <span className="text-sm text-slate-500">{task.project.organization.name} · {task.project.name} · {task.priority} · {task.assignee?.name ?? "Unassigned"}{task.dueDate ? ` · due ${formatDate(task.dueDate)}` : ""}{task.labels.length ? ` · ${task.labels.join(", ")}` : ""}{task.status !== "DONE" && task.dueDate && task.dueDate < new Date() ? " · overdue" : ""}</span>
            </span>
            <StatusPill value={task.status} />
          </li>
        ))}
        {tasks.length === 0 ? <p className="text-sm text-slate-500">No tasks yet.</p> : null}
      </ul>
    </div>
  );
}
