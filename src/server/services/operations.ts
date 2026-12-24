import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { assertCan, assertEntitlement, assertTimesheetMutable, centsToDecimalString, isCollectible, moneyToCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";
import { audit, type Actor } from "@/server/services/accounts";

export async function assertWorkspaceEntitlement(organizationId: string, key: string) {
  const subscription = await db.subscription.findFirst({
    where: { organizationId, status: { in: ["TRIALING", "ACTIVE", "PAST_DUE"] } },
    include: { plan: true },
    orderBy: { createdAt: "desc" },
  });
  if (!subscription) return;
  const suspended = await db.serviceSuspension.findFirst({
    where: { status: "ACTIVE", OR: [{ subscriptionId: subscription.id }, { organizationId, scope: "ORGANIZATION" }] },
  });
  if (suspended) throw new Error("This subscription is suspended until the linked invoice is paid. Billing and support stay available.");
  if (subscription.status === "PAST_DUE" && (!subscription.graceUntil || subscription.graceUntil.getTime() < Date.now())) {
    throw new Error("The subscription is past due and the grace period has ended");
  }
  assertEntitlement(subscription.plan.entitlements, key);
}

export async function setOrganizationStatus(actor: Actor, organizationId: string, status: "ACTIVE" | "SUSPENDED" | "TRIAL") {
  assertCan(actor, "clients:write");
  const organization = await db.organization.findUnique({ where: { id: organizationId } });
  if (!organization || organization.type !== "CLIENT") throw new Error("Client workspace not found");
  if (status === "SUSPENDED") throw new Error("Suspend the unpaid subscription from Finance. An overdue project invoice does not suspend the whole organization.");
  await db.organization.update({ where: { id: organizationId }, data: { status } });
  await audit(actor.id, "organization.status", "Organization", organizationId, { status });
}

export async function addClientContact(actor: Actor, clientId: string, input: { name: string; email?: string; phone?: string; role?: string }) {
  assertCan(actor, "clients:write");
  const contact = await db.clientContact.create({
    data: { clientId, name: input.name, email: input.email || null, phone: input.phone || null, role: input.role || null },
  });
  await audit(actor.id, "client.contact", "Client", clientId, { contactId: contact.id });
  return contact;
}

export async function assignAccountManager(actor: Actor, clientId: string, userId: string) {
  assertCan(actor, "clients:write");
  const manager = await db.user.findUnique({ where: { id: userId } });
  if (!manager || manager.role === "CLIENT") throw new Error("Choose an internal account manager");
  await db.client.update({ where: { id: clientId }, data: { accountManagerId: userId } });
  await audit(actor.id, "client.manager", "Client", clientId, { userId });
}

export async function addProjectNote(actor: Actor, kind: "milestone" | "risk" | "change" | "member", projectId: string, input: { title: string; detail?: string; userId?: string; dueDate?: string }) {
  assertCan(actor, "projects:write");
  const project = await db.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("Project not found");
  if (kind === "milestone") {
    const dueDate = input.dueDate ? new Date(`${input.dueDate}T00:00:00.000Z`) : null;
    return db.milestone.create({ data: { projectId, title: input.title, dueDate } });
  }
  if (kind === "risk") return db.projectRisk.create({ data: { projectId, title: input.title, impact: input.detail || "MEDIUM" } });
  if (kind === "change") return db.changeRequest.create({ data: { projectId, title: input.title, detail: input.detail || input.title } });
  if (!input.userId) throw new Error("Choose a teammate");
  return db.projectMember.upsert({
    where: { projectId_userId: { projectId, userId: input.userId } },
    update: { role: input.detail || "MEMBER" },
    create: { projectId, userId: input.userId, role: input.detail || "MEMBER" },
  });
}

export async function setProjectStatus(actor: Actor, projectId: string, status: "DRAFT" | "PLANNING" | "ACTIVE" | "ON_HOLD" | "IN_REVIEW" | "COMPLETED" | "CANCELLED" | "ARCHIVED") {
  assertCan(actor, "projects:write");
  await db.project.update({ where: { id: projectId }, data: { status } });
  await audit(actor.id, "project.status", "Project", projectId, { status });
}

export async function reviewTimesheet(actor: Actor, entryId: string, decision: "APPROVED" | "REJECTED") {
  assertCan(actor, "time:write");
  if (actor.role === "STAFF") throw new Error("Timesheet approval is limited to administrators");
  const entry = await db.timeEntry.findUnique({ where: { id: entryId } });
  if (!entry) throw new Error("Time entry not found");
  assertTimesheetMutable(entry.approvalStatus);
  await db.timeEntry.update({
    where: { id: entryId },
    data: { approvalStatus: decision, approvedById: decision === "APPROVED" ? actor.id : null },
  });
  await audit(actor.id, "time.review", "TimeEntry", entryId, { decision });
}

export async function issueCreditNote(actor: Actor, invoiceId: string, amount: string, reason: string) {
  assertCan(actor, "invoices:write");
  const invoice = await db.invoice.findUnique({ where: { id: invoiceId }, include: { payments: true, creditNotes: true } });
  if (!invoice) throw new Error("Invoice not found");
  if (invoice.status === "DRAFT" || invoice.status === "VOID") throw new Error("Issue the invoice before adding a credit note");
  const creditCents = moneyToCents(amount);
  const already = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
  const balance = moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - already;
  if (creditCents <= 0 || creditCents > balance) throw new Error("Credit note must be within the remaining balance");
  const latest = await db.creditNote.findFirst({ orderBy: { number: "desc" } });
  const current = latest ? Number(latest.number.match(/(\d+)$/)?.[1] ?? "1000") : 1000;
  const note = await db.creditNote.create({
    data: {
      invoiceId,
      number: `CN-${String(current + 1).padStart(5, "0")}`,
      amount: centsToDecimalString(creditCents),
      reason,
    },
  });
  await audit(actor.id, "invoice.credit", "Invoice", invoiceId, { number: note.number, amount: centsToDecimalString(creditCents) });
  return note;
}

export async function createDocumentGrant(actor: Actor, documentId: string) {
  assertCan(actor, "documents:write");
  const document = await db.document.findUnique({ where: { id: documentId } });
  if (!document) throw new Error("Document not found");
  if (actor.role === "CLIENT" && document.organizationId !== actor.organizationId) throw new Error("Document not found");
  const token = randomBytes(24).toString("base64url");
  await db.documentGrant.create({
    data: {
      documentId,
      tokenHash: createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });
  return token;
}

export async function savePlatformSettings(actor: Actor, input: { retentionDays: number; renewalReminderDays: number; notifyOnAssignment: boolean }) {
  assertCan(actor, "audit:read");
  if (actor.role === "STAFF") throw new Error("Only administrators can change platform settings");
  if (input.retentionDays < 30 || input.retentionDays > 3650) throw new Error("Retention must be between 30 and 3650 days");
  await db.platformSetting.upsert({
    where: { id: "platform" },
    update: input,
    create: { id: "platform", ...input },
  });
  await audit(actor.id, "settings.update", "PlatformSetting", "platform", input);
}

export function invoiceStillCollectible(status: InvoiceStatus) {
  return isCollectible(status);
}
