import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export type TenantTx = Prisma.TransactionClient;

export async function withTenant<T>(organizationId: string, fn: (tx: TenantTx) => Promise<T>) {
  if (!organizationId) throw new Error("Choose a workspace");
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.tenant_id', ${organizationId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.tenant_scope', 'tenant', true)`;
    await tx.$executeRawUnsafe("SET LOCAL ROLE guudle_app");
    return fn(tx);
  });
}
