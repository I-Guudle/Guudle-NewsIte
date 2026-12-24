import "server-only";
import { mkdir, writeFile, readFile, unlink } from "node:fs/promises";
import path from "node:path";
import { db } from "@/lib/db";
import { assertCan, safeFilename } from "@/lib/permissions";
import { resolveInside } from "@/lib/security/safe-path";
import { clientMayReadDocument } from "@/server/policies/access";
import { tenantForWrite } from "@/server/tenancy/policy";
import { withTenant } from "@/server/tenancy/transaction";
import { audit, type Actor } from "@/server/services/accounts";
import { createEnquiry } from "@/server/repositories/enquiries";

const ALLOWED_MIME = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain"]);

export async function createTicket(
  actor: Actor,
  input: { subject: string; body: string; priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"; organizationId?: string },
) {
  const requestedId = actor.role === "CLIENT" ? actor.organizationId : input.organizationId;
  const target = requestedId ? await db.organization.findUnique({ where: { id: requestedId } }) : null;
  const organizationId = tenantForWrite(actor, input.organizationId, actor.role === "CLIENT" ? { id: actor.organizationId, type: "CLIENT" } : target);
  if (actor.role === "CLIENT") {
    assertCan(actor, "tickets:create");
    const { assertWorkspaceEntitlement } = await import("@/server/services/operations");
    await assertWorkspaceEntitlement(organizationId, "support");
  }
  else assertCan(actor, "tickets:triage");
  if (actor.role !== "CLIENT") {
    const organization = await db.organization.findUnique({ where: { id: organizationId } });
    if (!organization || organization.type !== "CLIENT") throw new Error("Choose a client workspace");
  }
  const ticket = await withTenant(organizationId, (tx) => tx.supportTicket.create({
    data: {
      organizationId,
      createdById: actor.id,
      subject: input.subject,
      body: input.body,
      priority: input.priority,
    },
  }));
  await audit(actor.id, "ticket.create", "SupportTicket", ticket.id);
  return ticket;
}

export async function addComment(actor: Actor, ticketId: string, body: string, internal = false) {
  const ticket = await db.supportTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error("Ticket not found");
  if (actor.role === "CLIENT" && ticket.organizationId !== actor.organizationId) throw new Error("Ticket not found");
  if (actor.role !== "CLIENT") assertCan(actor, "tickets:triage");
  const comment = await db.ticketComment.create({ data: { ticketId, authorId: actor.id, body, internal: actor.role !== "CLIENT" && internal } });
  await audit(actor.id, "ticket.comment", "SupportTicket", ticketId);
  return comment;
}

export async function setTicketStatus(
  actor: Actor,
  ticketId: string,
  status: "OPEN" | "IN_PROGRESS" | "WAITING" | "RESOLVED" | "CLOSED",
) {
  const ticket = await db.supportTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error("Ticket not found");
  if (actor.role === "CLIENT") {
    if (ticket.organizationId !== actor.organizationId) throw new Error("Ticket not found");
    if (status !== "CLOSED") throw new Error("You do not have permission to change that status");
  } else {
    assertCan(actor, "tickets:triage");
  }
  await db.supportTicket.update({ where: { id: ticketId }, data: { status } });
  await audit(actor.id, "ticket.status", "SupportTicket", ticketId, { status });
}

export async function saveEnquiry(input: {
  kind?: "CONTACT" | "QUOTE" | "CONSULTATION";
  name: string;
  email: string;
  company?: string;
  phone?: string;
  serviceName?: string;
  message: string;
}) {
  return createEnquiry({
    kind: input.kind ?? "CONTACT",
    name: input.name,
    email: input.email,
    company: input.company,
    phone: input.phone,
    serviceName: input.serviceName,
    message: input.message,
  });
}

export async function saveDocument(actor: Actor, organizationId: string, file: File) {
  assertCan(actor, "documents:write");
  const targetRecord = await db.organization.findUnique({ where: { id: actor.role === "CLIENT" ? actor.organizationId : organizationId } });
  const targetOrg = tenantForWrite(actor, organizationId, actor.role === "CLIENT" ? { id: actor.organizationId, type: "CLIENT" } : targetRecord);
  if (!targetOrg) throw new Error("Choose a workspace");
  const organization = await db.organization.findUnique({ where: { id: targetOrg } });
  if (!organization) throw new Error("Workspace not found");
  if (file.size <= 0) throw new Error("Choose a file");
  if (file.size > 5 * 1024 * 1024) throw new Error("Files must be 5 MB or smaller");
  if (!ALLOWED_MIME.has(file.type)) throw new Error("Upload a PDF, PNG, JPEG, WebP, or text file");
  const id = crypto.randomUUID();
  const storageKey = path.join(targetOrg, `${id}-${safeFilename(file.name)}`);
  const root = path.join(process.cwd(), "storage", "private");
  const absolute = resolveInside(root, storageKey.split(path.sep));
  if (!absolute) throw new Error("Could not store that file");
  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, Buffer.from(await file.arrayBuffer()));
  try {
    const document = await withTenant(targetOrg, (tx) => tx.document.create({
      data: {
        organizationId: targetOrg,
        name: safeFilename(file.name),
        storageKey,
        mimeType: file.type,
        sizeBytes: file.size,
        uploadedById: actor.id,
        clientVisible: actor.role === "CLIENT",
      },
    }));
    await audit(actor.id, "document.upload", "Document", document.id);
    return document;
  } catch (error) {
    await unlink(absolute).catch(() => undefined);
    throw error;
  }
}

export async function readDocument(actor: Actor, documentId: string) {
  const document = await db.document.findUnique({ where: { id: documentId } });
  if (!document) return null;
  if (!clientMayReadDocument(actor, document)) return null;
  const absolute = resolveInside(path.join(process.cwd(), "storage", "private"), document.storageKey.split(/[\\/]/));
  if (!absolute) return null;
  const bytes = await readFile(absolute);
  return { document, bytes };
}
