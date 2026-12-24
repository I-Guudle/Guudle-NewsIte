import { apiError, apiJson, limitRequest, requireApiUser, sameOrigin } from "@/lib/api/http";
import { parseListQuery } from "@/lib/api/list-query";
import { projectSchema } from "@/lib/validation";
import { createProject } from "@/server/services/delivery";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const limited = limitRequest(request, "projects");
  if (limited) return limited;
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const list = parseListQuery(new URL(request.url).searchParams, ["updatedAt", "name", "dueDate"], "updatedAt");
  const where = {
    ...(auth.user.role === "CLIENT" ? { organizationId: auth.user.organizationId, status: { notIn: ["DRAFT" as const, "ARCHIVED" as const] } } : {}),
    ...(list.q ? { name: { contains: list.q, mode: "insensitive" as const } } : {}),
  };
  const [projects, total] = await Promise.all([
    db.project.findMany({
      where,
      orderBy: list.sort === "name" ? { name: list.dir } : list.sort === "dueDate" ? { dueDate: list.dir } : { updatedAt: list.dir },
      skip: list.skip,
      take: list.take,
      select: { id: true, name: true, status: true, organizationId: true, dueDate: true, updatedAt: true },
    }),
    db.project.count({ where }),
  ]);
  return apiJson({ projects, page: list.page, pageSize: list.pageSize, total });
}

export async function POST(request: Request) {
  const limited = limitRequest(request, "projects-write", 20);
  if (limited) return limited;
  if (!sameOrigin(request)) return apiJson({ error: "Cross-origin request blocked" }, 403);
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null);
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) return apiJson({ error: parsed.error.issues[0]?.message ?? "Invalid project" }, 400);
  try {
    const project = await createProject(auth.user, parsed.data);
    return apiJson({ id: project.id, name: project.name, status: project.status }, 201);
  } catch (error) {
    return apiError(error, "The project could not be created");
  }
}
