import { notFound } from "next/navigation";
import { addTimeAction, createTaskAction, updateTaskStatusAction } from "@/features/clients/admin-actions";
import { projectOpsAction, timesheetAction } from "@/features/clients/operations-actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function ProjectDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const [project, staff] = await Promise.all([
    db.project.findUnique({
      where: { id },
      include: { organization: true, members: { include: { user: true } }, milestones: true, risks: true, changes: true, tasks: { include: { assignee: true }, orderBy: { createdAt: "desc" } }, timeEntries: { include: { user: true }, orderBy: { workDate: "desc" } } },
    }),
    db.user.findMany({ where: { role: { in: ["SUPER_ADMIN", "ADMIN", "STAFF"] }, status: "ACTIVE" }, orderBy: { name: "asc" } }),
  ]);
  if (!project) notFound();
  const minutes = project.timeEntries.reduce((sum, entry) => sum + entry.minutes, 0);
  return (
    <div>
      <PageTitle title={project.name} text={`${project.organization.name}${project.budget ? ` · Budget ${formatMoney(moneyToCents(project.budget.toString()))}` : ""}`} />
      <Alerts {...alerts} />
      <p className="mb-4 text-sm text-slate-600">{project.description}</p>
      <form action={projectOpsAction} className="card mb-6 flex flex-wrap items-end gap-3">
        <input type="hidden" name="projectId" value={project.id} />
        <input type="hidden" name="kind" value="status" />
        <label><span className="label">Status</span><select className="field" name="status" defaultValue={project.status}>{["DRAFT", "PLANNING", "ACTIVE", "ON_HOLD", "IN_REVIEW", "COMPLETED", "CANCELLED", "ARCHIVED"].map((status) => <option key={status}>{status}</option>)}</select></label>
        <button className="btn-navy" type="submit">Update status</button>
      </form>
      <div className="mb-6 grid gap-3 lg:grid-cols-2">
        <form action={projectOpsAction} className="card space-y-2">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="kind" value="milestone" />
          <h2 className="font-bold">Milestone</h2>
          <input className="field" name="title" placeholder="Title" required />
          <input className="field" type="date" name="dueDate" />
          <button className="btn-ghost" type="submit">Add milestone</button>
          <ul className="text-sm">{project.milestones.map((item) => <li key={item.id}>{item.title} · {formatDate(item.dueDate)}</li>)}</ul>
        </form>
        <form action={projectOpsAction} className="card space-y-2">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="kind" value="member" />
          <h2 className="font-bold">Team</h2>
          <select className="field" name="userId" required><option value="">Teammate</option>{staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select>
          <input className="field" name="detail" placeholder="MANAGER or MEMBER" defaultValue="MEMBER" />
          <input className="field" name="title" defaultValue="Assignment" />
          <button className="btn-ghost" type="submit">Assign</button>
          <ul className="text-sm">{project.members.map((member) => <li key={member.id}>{member.user.name} · {member.role}</li>)}</ul>
        </form>
        <form action={projectOpsAction} className="card space-y-2">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="kind" value="risk" />
          <h2 className="font-bold">Risk</h2>
          <input className="field" name="title" required placeholder="Risk" />
          <input className="field" name="detail" placeholder="LOW, MEDIUM, or HIGH" defaultValue="MEDIUM" />
          <button className="btn-ghost" type="submit">Record risk</button>
          <ul className="text-sm">{project.risks.map((risk) => <li key={risk.id}>{risk.title} · {risk.impact} · {risk.status}</li>)}</ul>
        </form>
        <form action={projectOpsAction} className="card space-y-2">
          <input type="hidden" name="projectId" value={project.id} />
          <input type="hidden" name="kind" value="change" />
          <h2 className="font-bold">Change request</h2>
          <input className="field" name="title" required placeholder="Title" />
          <textarea className="field" name="detail" required placeholder="What changed" />
          <button className="btn-ghost" type="submit">Record change</button>
          <ul className="text-sm">{project.changes.map((change) => <li key={change.id}>{change.title} · {change.status}</li>)}</ul>
        </form>
      </div>
      <form action={createTaskAction} className="card mb-6 grid gap-3 md:grid-cols-4">
        <input type="hidden" name="projectId" value={project.id} />
        <label className="md:col-span-2"><span className="label">Task</span><input className="field" name="title" required /></label>
        <label><span className="label">Assignee</span>
          <select className="field" name="assigneeId"><option value="">Unassigned</option>{staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select>
        </label>
        <label><span className="label">Due</span><input className="field" type="date" name="dueDate" /></label>
        <button className="btn-primary" type="submit">Add task</button>
      </form>
      <div className="card mb-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-slate-500"><th className="py-2">Task</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            {project.tasks.map((task) => (
              <tr key={task.id} className="border-t border-slate-100">
                <td className="py-3">{task.title}</td>
                <td>{task.assignee?.name ?? "—"}</td>
                <td>{formatDate(task.dueDate)}</td>
                <td>
                  <form action={updateTaskStatusAction} className="flex gap-2">
                    <input type="hidden" name="taskId" value={task.id} />
                    <input type="hidden" name="projectId" value={project.id} />
                    <select className="field" name="status" defaultValue={task.status} aria-label={`Status for ${task.title}`}>
                      {["TODO", "IN_PROGRESS", "REVIEW", "DONE"].map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <button className="btn-ghost" type="submit">Save</button>
                  </form>
                  <StatusPill value={task.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form action={addTimeAction} className="card mb-6 grid gap-3 md:grid-cols-4">
        <input type="hidden" name="projectId" value={project.id} />
        <label><span className="label">Minutes</span><input className="field" name="minutes" type="number" min={1} max={1440} required /></label>
        <label><span className="label">Billable</span><select className="field" name="billable"><option value="yes">Yes</option><option value="no">No</option></select></label>
        <label className="md:col-span-2"><span className="label">Note</span><input className="field" name="note" /></label>
        <button className="btn-primary" type="submit">Record time</button>
      </form>
      <p className="mb-3 text-sm font-semibold text-slate-600">{minutes} minutes logged</p>
      <ul className="space-y-2 text-sm">
        {project.timeEntries.map((entry) => (
          <li key={entry.id} className="card flex items-center justify-between gap-3">
            <span>{entry.user.name} · {entry.minutes} min · {entry.billable ? "Billable" : "Non-billable"} · {entry.approvalStatus} · {entry.note}</span>
            {entry.approvalStatus !== "APPROVED" ? (
              <span className="flex gap-2">
                <form action={timesheetAction}><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="entryId" value={entry.id} /><input type="hidden" name="decision" value="APPROVED" /><button className="btn-ghost" type="submit">Approve</button></form>
                <form action={timesheetAction}><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="entryId" value={entry.id} /><input type="hidden" name="decision" value="REJECTED" /><button className="btn-ghost" type="submit">Reject</button></form>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
