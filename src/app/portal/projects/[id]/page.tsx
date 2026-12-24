import { notFound } from "next/navigation";
import { changeRequestAction, deliverableAction, taskCommentAction } from "@/features/portal/actions";
import { Alerts, PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function PortalProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const { id } = await params;
  const alerts = await readAlerts(searchParams);
  const project = await db.project.findFirst({
    where: { id, organizationId: user.organizationId, status: { not: "DRAFT" } },
    include: {
      tasks: { where: { clientVisible: true }, include: { comments: { where: { visibility: "CLIENT" }, include: { author: { select: { name: true } } }, orderBy: { createdAt: "asc" } } }, orderBy: { createdAt: "desc" } },
      milestones: { orderBy: { dueDate: "asc" } },
      deliverables: { where: { status: { not: "DRAFT" } }, orderBy: { createdAt: "desc" } },
      changes: { where: { clientVisible: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!project) notFound();
  const done = project.tasks.filter((task) => task.status === "DONE").length;
  const percent = project.tasks.length === 0 ? 0 : Math.round((done / project.tasks.length) * 100);
  return (
    <div>
      <PageTitle title={project.name} text={project.description ?? "Shared project workspace."} />
      <Alerts {...alerts} />
      <p className="text-sm text-slate-600">Progress {percent}% of shared tasks · due {formatDate(project.dueDate)}</p>
      <StatusPill value={project.status} />
      <section className="mt-6">
        <h2 className="font-bold">Milestones</h2>
        <ul className="mt-2 space-y-2 text-sm">{project.milestones.map((item) => <li key={item.id} className="card">{item.title} · {formatDate(item.dueDate)} · {item.completed ? "Complete" : "Open"}</li>)}{project.milestones.length === 0 ? <li>No milestones yet.</li> : null}</ul>
      </section>
      <section className="mt-6">
        <h2 className="font-bold">Deliverables</h2>
        <ul className="mt-2 space-y-2">
          {project.deliverables.map((item) => (
            <li key={item.id} className="card text-sm">
              <div className="flex items-center justify-between gap-3"><strong>{item.title}</strong><StatusPill value={item.status} /></div>
              <p className="mt-2 whitespace-pre-wrap">{item.summary}</p>
              {item.status === "SHARED" ? (
                <div className="mt-3 flex gap-2">
                  <form action={deliverableAction}><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="deliverableId" value={item.id} /><input type="hidden" name="decision" value="approve" /><button className="btn-primary" type="submit">Approve</button></form>
                  <form action={deliverableAction}><input type="hidden" name="projectId" value={project.id} /><input type="hidden" name="deliverableId" value={item.id} /><input type="hidden" name="decision" value="changes" /><button className="btn-ghost" type="submit">Request changes</button></form>
                </div>
              ) : null}
            </li>
          ))}
          {project.deliverables.length === 0 ? <li className="text-sm text-slate-500">No deliverables have been shared.</li> : null}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-bold">Shared tasks</h2>
        <ul className="mt-2 space-y-3">
          {project.tasks.map((task) => (
            <li key={task.id} className="card text-sm">
              <div className="flex items-center justify-between"><strong>{task.title}</strong><StatusPill value={task.status} /></div>
              <p className="text-slate-500">Due {formatDate(task.dueDate)}</p>
              <ul className="mt-2 space-y-1">{task.comments.map((comment) => <li key={comment.id}><strong>{comment.author.name}</strong> · {formatDate(comment.createdAt)}<br />{comment.body}</li>)}</ul>
              <form action={taskCommentAction} className="mt-3 flex flex-wrap gap-2">
                <input type="hidden" name="projectId" value={project.id} />
                <input type="hidden" name="taskId" value={task.id} />
                <input className="field min-w-48 flex-1" name="body" placeholder="Comment" required />
                <button className="btn-navy" type="submit">Comment</button>
              </form>
            </li>
          ))}
          {project.tasks.length === 0 ? <li className="text-sm text-slate-500">No tasks have been shared on this project.</li> : null}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-bold">Change requests</h2>
        <ul className="mt-2 space-y-2 text-sm">{project.changes.map((item) => <li key={item.id} className="card"><strong>{item.title}</strong> · {item.status}<p className="mt-1 whitespace-pre-wrap">{item.detail}</p></li>)}</ul>
        <form action={changeRequestAction} className="card mt-3 space-y-3">
          <input type="hidden" name="projectId" value={project.id} />
          <label><span className="label">Title</span><input className="field" name="title" required /></label>
          <label><span className="label">What should change</span><textarea className="field" name="detail" required /></label>
          <button className="btn-primary" type="submit">Submit change request</button>
        </form>
      </section>
    </div>
  );
}
