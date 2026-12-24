import { db } from "@/lib/db";

export function listPayments(organizationId?: string) {
  return db.payment.findMany({
    where: organizationId ? { organizationId } : undefined,
    include: { invoice: true, organization: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}
