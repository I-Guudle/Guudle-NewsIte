import { apiError, apiJson, limitRequest, requireApiUser, sameOrigin } from "@/lib/api/http";
import { parseListQuery } from "@/lib/api/list-query";
import { ticketSchema } from "@/lib/validation";
import { createTicket } from "@/server/services/support";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const limited = limitRequest(request, "tickets");
  if (limited) return limited;
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const list = parseListQuery(new URL(request.url).searchParams, ["updatedAt", "createdAt"], "updatedAt");
  const where = auth.user.role === "CLIENT" ? { organizationId: auth.user.organizationId } : {};
  const [tickets, total] = await Promise.all([
    db.supportTicket.findMany({
      where,
      orderBy: list.sort === "createdAt" ? { createdAt: list.dir } : { updatedAt: list.dir },
      skip: list.skip,
      take: list.take,
      select: { id: true, subject: true, status: true, priority: true, organizationId: true, updatedAt: true },
    }),
    db.supportTicket.count({ where }),
  ]);
  return apiJson({ tickets, page: list.page, pageSize: list.pageSize, total });
}

export async function POST(request: Request) {
  const limited = limitRequest(request, "tickets-write", 20);
  if (limited) return limited;
  if (!sameOrigin(request)) return apiJson({ error: "Cross-origin request blocked" }, 403);
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const body = await request.json().catch(() => null);
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) return apiJson({ error: parsed.error.issues[0]?.message ?? "Invalid ticket" }, 400);
  try {
    const ticket = await createTicket(auth.user, { ...parsed.data, organizationId: parsed.data.organizationId || undefined });
    return apiJson({ id: ticket.id, subject: ticket.subject, status: ticket.status }, 201);
  } catch (error) {
    return apiError(error, "The ticket could not be created");
  }
}
