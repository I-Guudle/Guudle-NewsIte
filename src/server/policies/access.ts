import type { Actor } from "@/lib/auth";

export function assertSameOrganization(actor: Actor, organizationId: string) {
  if (actor.role === "CLIENT" && actor.organizationId !== organizationId) {
    throw new Error("You do not have permission to do that");
  }
}

export function clientMayReadDocument(
  actor: { role: string; organizationId: string },
  document: { organizationId: string; clientVisible: boolean },
) {
  if (actor.role !== "CLIENT") return true;
  return actor.organizationId === document.organizationId && document.clientVisible;
}

export function clientMayReadInvoice(status: string) {
  return status !== "DRAFT";
}
