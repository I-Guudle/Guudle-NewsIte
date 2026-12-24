import { db } from "@/lib/db";

export function listProducts() {
  return db.product.findMany({ orderBy: { name: "asc" } });
}

export function listServiceOfferings() {
  return db.serviceOffering.findMany({ orderBy: { name: "asc" } });
}
