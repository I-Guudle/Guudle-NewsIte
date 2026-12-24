import { db } from "@/lib/db";

export function listPlans() {
  return db.plan.findMany({ where: { visibility: "PUBLISHED" }, orderBy: { priceMonthly: "asc" } });
}
