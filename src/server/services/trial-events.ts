import "server-only";
import type { Prisma, PrismaClient, TrialEventKind } from "@prisma/client";

type TrialWriter = Prisma.TransactionClient | PrismaClient;

export async function recordTrialEvent(
  writer: TrialWriter,
  input: { organizationId: string; subscriptionId: string; kind: TrialEventKind; detail?: string },
) {
  await writer.trialEvent.upsert({
    where: { subscriptionId_kind: { subscriptionId: input.subscriptionId, kind: input.kind } },
    update: {},
    create: {
      organizationId: input.organizationId,
      subscriptionId: input.subscriptionId,
      kind: input.kind,
      detail: input.detail ?? null,
    },
  });
}
