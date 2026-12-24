import { apiError, apiJson, limitRequest, requireApiUser, sameOrigin } from "@/lib/api/http";
import { parseListQuery } from "@/lib/api/list-query";
import { taskSchema } from "@/lib/validation";
import { createTask } from "@/server/services/delivery";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const limited = limitRequest(request, "tasks");
  if (limited) return limited;
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const url = new URL(request.url);
  const list = parseListQuery(url.searchParams, ["updatedAt", "dueDate", "title"], "updatedAt");
  const assigneeId = url.searchParams.get("assigneeId") || undefined;
  const where = {
    ...(auth.user.role === "CLIENT" ? { organizationId: auth.user.organizationId, clientVisible: true } : {}),
    ...(assigneeId ? { assigneeId } : {}),
    ...(list.q ? { title: { contains: list.q, mode: "insensitive" as const } } : {}),
  };
  const [tasks, total] = await Promise.all([
    db.task.findMany({
      where,
      orderBy: list.sort === "dueDate" ? { dueDate: list.dir } : list.sort === "title" ? { title: list.dir } : { updatedAt: list.dir },
      skip: list.skip,
      take: list.take,
      select: { id: true, title: true, status: true, projectId: true, organizationId: true, assigneeId: true, dueDate: true },
    }),
    db.task.count({ where }),
  ]);
  return apiJson({ tasks, page: list.page, pageSize: list.pageSize, total });
}

export async function POST(request: Request) {
  const limited = limitRequest(request, "tasks-write", 30);
  if (limited) return limited;
  if (!sameOrigin(request)) return apiJson({ error: "Cross-origin request blocked" }, 403);
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null);
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success) return apiJson({ error: parsed.error.issues[0]?.message ?? "Invalid task" }, 400);
  try {
    const task = await createTask(auth.user, parsed.data);
    return apiJson({ id: task.id, title: task.title, status: task.status }, 201);
  } catch (error) {
    return apiError(error, "The task could not be created");
  }
}
