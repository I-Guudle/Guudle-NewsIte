import "server-only";
import { db } from "@/lib/db";
import { assertCan, centsToDecimalString, moneyToCents } from "@/lib/permissions";
import { audit, type Actor } from "@/server/services/accounts";
import { tenantForWrite } from "@/server/tenancy/policy";
import { withTenant } from "@/server/tenancy/transaction";

function parseDate(value?: string) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) throw new Error("Enter a valid date");
  return date;
}

async function requireClientOrg(organizationId: string) {
  const organization = await db.organization.findUnique({ where: { id: organizationId }, include: { client: true } });
  if (!organization || organization.type !== "CLIENT") throw new Error("Choose a client workspace");
  return organization;
}

export async function createProject(
  actor: Actor,
  input: { organizationId: string; name: string; description?: string; budget?: string; dueDate?: string },
) {
  assertCan(actor, "projects:write");
  const requested = await db.organization.findUnique({ where: { id: actor.role === "CLIENT" ? actor.organizationId : input.organizationId }, include: { client: true } });
  const organizationId = tenantForWrite(actor, input.organizationId, requested);
  const organization = requested?.id === organizationId ? requested : await requireClientOrg(organizationId);
  const project = await withTenant(organizationId, (tx) => tx.project.create({
    data: {
      organizationId,
      clientId: organization.client?.id,
      name: input.name,
      description: input.description || null,
      status: "ACTIVE",
      budget: input.budget ? centsToDecimalString(moneyToCents(input.budget)) : null,
      dueDate: parseDate(input.dueDate),
      startDate: new Date(),
    },
  }));
  await audit(actor.id, "project.create", "Project", project.id);
  return project;
}

export async function createTask(actor: Actor, input: { projectId: string; title: string; assigneeId?: string; dueDate?: string }) {
  assertCan(actor, "tasks:write");
  const project = await db.project.findUnique({ where: { id: input.projectId } });
  if (!project) throw new Error("Project not found");
  if (input.assigneeId) {
    const assignee = await db.user.findUnique({ where: { id: input.assigneeId } });
    if (!assignee || assignee.role === "CLIENT") throw new Error("Assign the task to an internal teammate");
  }
  const task = await withTenant(project.organizationId, (tx) => tx.task.create({
    data: {
      projectId: project.id,
      organizationId: project.organizationId,
      title: input.title,
      assigneeId: input.assigneeId || null,
      dueDate: parseDate(input.dueDate),
    },
  }));
  await audit(actor.id, "task.create", "Task", task.id);
  return task;
}

export async function updateTaskStatus(actor: Actor, taskId: string, status: "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE") {
  assertCan(actor, "tasks:write");
  const task = await db.task.update({ where: { id: taskId }, data: { status } });
  await audit(actor.id, "task.status", "Task", task.id, { status });
  return task;
}

export async function addTime(actor: Actor, input: { projectId: string; minutes: number; note?: string; billable: boolean }) {
  assertCan(actor, "time:write");
  const project = await db.project.findUnique({ where: { id: input.projectId } });
  if (!project) throw new Error("Project not found");
  const entry = await db.timeEntry.create({
    data: {
      projectId: project.id,
      userId: actor.id,
      minutes: input.minutes,
      billable: input.billable,
      note: input.note || null,
    },
  });
  await audit(actor.id, "time.create", "TimeEntry", entry.id, { minutes: input.minutes });
  return entry;
}

export async function createContract(actor: Actor, input: { organizationId: string; title: string; value: string; startsOn?: string; endsOn?: string }) {
  assertCan(actor, "contracts:write");
  const organization = await requireClientOrg(input.organizationId);
  const contract = await db.contract.create({
    data: {
      organizationId: organization.id,
      clientId: organization.client?.id,
      title: input.title,
      value: centsToDecimalString(moneyToCents(input.value)),
      status: "ACTIVE",
      startsOn: parseDate(input.startsOn),
      endsOn: parseDate(input.endsOn),
    },
  });
  await audit(actor.id, "contract.create", "Contract", contract.id);
  return contract;
}

export async function createService(actor: Actor, input: { name: string; description: string; monthlyPrice?: string; code?: string; category?: string; pricingModel?: "ONE_TIME" | "RECURRING"; setupFee?: string; deliveryNotes?: string; contractTerms?: string }) {
  assertCan(actor, "catalog:write");
  const { slugify } = await import("@/lib/permissions");
  const service = await db.serviceOffering.create({
    data: {
      name: input.name,
      slug: `${slugify(input.name)}-${Date.now().toString(36)}`,
      code: input.code || null,
      category: input.category || null,
      description: input.description,
      pricingModel: input.pricingModel ?? "RECURRING",
      monthlyPrice: input.monthlyPrice ? centsToDecimalString(moneyToCents(input.monthlyPrice)) : null,
      setupFee: input.setupFee ? centsToDecimalString(moneyToCents(input.setupFee)) : null,
      deliveryNotes: input.deliveryNotes || null,
      contractTerms: input.contractTerms || null,
    },
  });
  await audit(actor.id, "service.create", "ServiceOffering", service.id);
  return service;
}

export async function createProduct(actor: Actor, input: { name: string; sku: string; description: string; price: string }) {
  assertCan(actor, "catalog:write");
  const product = await db.product.create({
    data: {
      name: input.name,
      sku: input.sku.toUpperCase(),
      description: input.description,
      price: centsToDecimalString(moneyToCents(input.price)),
    },
  });
  await audit(actor.id, "product.create", "Product", product.id);
  return product;
}
