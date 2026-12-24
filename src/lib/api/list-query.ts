import { z } from "zod";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).catch(1),
  pageSize: z.coerce.number().int().min(1).max(50).catch(20),
  q: z.string().trim().max(80).catch(""),
  sort: z.string().trim().max(40).optional().catch(undefined),
  dir: z.enum(["asc", "desc"]).catch("desc"),
});

export type ListQuery = {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
  q: string;
  sort: string;
  dir: "asc" | "desc";
};

export function parseListQuery(search: URLSearchParams, allowedSort: readonly string[], fallbackSort: string): ListQuery {
  const parsed = querySchema.parse({
    page: search.get("page") ?? undefined,
    pageSize: search.get("pageSize") ?? undefined,
    q: search.get("q") ?? "",
    sort: search.get("sort") ?? undefined,
    dir: search.get("dir") ?? undefined,
  });
  const sort = parsed.sort && allowedSort.includes(parsed.sort) ? parsed.sort : fallbackSort;
  return {
    page: parsed.page,
    pageSize: parsed.pageSize,
    skip: (parsed.page - 1) * parsed.pageSize,
    take: parsed.pageSize,
    q: parsed.q,
    sort,
    dir: parsed.dir,
  };
}
