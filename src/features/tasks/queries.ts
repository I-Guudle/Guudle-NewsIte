import { db } from "@/lib/db";

export function listTasks(organizationId?: string) {
  return db.task.findMany({
    where: organizationId ? { project: { organizationId } } : undefined,
    include: { project: { include: { organization: true } }, assignee: true },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });
}
