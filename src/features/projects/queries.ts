import { db } from "@/lib/db";

export function listProjects(organizationId?: string) {
  return db.project.findMany({
    where: organizationId ? { organizationId } : undefined,
    orderBy: { updatedAt: "desc" },
  });
}
