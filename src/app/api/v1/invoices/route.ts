import { apiJson, limitRequest, requireApiUser } from "@/lib/api/http";
import { parseListQuery } from "@/lib/api/list-query";
import { canViewOrgFinance } from "@/lib/permissions/access-role";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const limited = limitRequest(request, "invoices");
  if (limited) return limited;
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  const list = parseListQuery(new URL(request.url).searchParams, ["createdAt", "dueDate", "number"], "createdAt");
  const client = auth.user.role === "CLIENT";
  if (!canViewOrgFinance(auth.user, auth.user.organizationId)) {
    return apiJson({ error: "You do not have permission to view financial records" }, 403);
  }
  const where = client
    ? { organizationId: auth.user.organizationId, status: { not: "DRAFT" as const } }
    : {};
  const [invoices, total] = await Promise.all([
    db.invoice.findMany({
      where,
      orderBy: list.sort === "dueDate" ? { dueDate: list.dir } : list.sort === "number" ? { number: list.dir } : { createdAt: list.dir },
      skip: list.skip,
      take: list.take,
      select: { id: true, number: true, status: true, total: true, currency: true, organizationId: true, dueDate: true },
    }),
    db.invoice.count({ where }),
  ]);
  return apiJson({
    invoices: invoices.map((invoice) => ({ ...invoice, total: invoice.total.toString() })),
    page: list.page,
    pageSize: list.pageSize,
    total,
  });
}
