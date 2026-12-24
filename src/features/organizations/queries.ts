import { db } from "@/lib/db";

export function listOrganizations() {
  return db.organization.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { users: true, projects: true, memberships: true } } } });
}
