import "server-only";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { centsToDecimalString, moneyToCents } from "@/lib/permissions";
import { assertCanAssign, membershipFor } from "@/lib/permissions/access-role";
import { audit, type Actor } from "@/server/services/accounts";
import { hashSecret } from "@/server/repositories/tokens";
import { canManageOrganization } from "@/server/tenancy/policy";
import { queueNotice } from "@/server/services/notices";

function assertClient(actor: Actor) {
  if (actor.role !== "CLIENT") throw new Error("You do not have permission to do that");
}

async function ownProject(actor: Actor, projectId: string) {
  const project = await db.project.findFirst({ where: { id: projectId, organizationId: actor.organizationId } });
  if (!project) throw new Error("Project not found");
  return project;
}

async function notify(organizationId: string, title: string, body: string, href?: string) {
  await db.portalNotification.create({ data: { organizationId, title, body, href } });
}

export async function commentOnTask(actor: Actor, taskId: string, body: string) {
  assertClient(actor);
  const task = await db.task.findFirst({
    where: { id: taskId, clientVisible: true, project: { organizationId: actor.organizationId } },
  });
  if (!task) throw new Error("Task not found");
  const comment = await db.taskComment.create({
    data: { taskId, authorId: actor.id, body, visibility: "CLIENT" },
  });
  await audit(actor.id, "task.comment", "Task", taskId);
  return comment;
}

export async function reviewDeliverable(actor: Actor, deliverableId: string, decision: "APPROVED" | "CHANGES_REQUESTED") {
  assertClient(actor);
  const deliverable = await db.deliverable.findFirst({
    where: { id: deliverableId, status: "SHARED", project: { organizationId: actor.organizationId } },
  });
  if (!deliverable) throw new Error("That deliverable is not ready for review");
  await db.deliverable.update({ where: { id: deliverable.id }, data: { status: decision } });
  await notify(actor.organizationId, "Deliverable reviewed", `${deliverable.title} is ${decision === "APPROVED" ? "approved" : "waiting for changes"}.`, `/portal/projects/${deliverable.projectId}`);
  await audit(actor.id, "deliverable.review", "Deliverable", deliverable.id, { decision });
}

export async function submitChangeRequest(actor: Actor, projectId: string, title: string, detail: string) {
  assertClient(actor);
  await ownProject(actor, projectId);
  const request = await db.changeRequest.create({
    data: { projectId, title, detail, authorId: actor.id, clientVisible: true, status: "OPEN" },
  });
  await notify(actor.organizationId, "Change request sent", title, `/portal/projects/${projectId}`);
  await audit(actor.id, "change.request", "ChangeRequest", request.id);
  return request;
}

export async function approveProposal(actor: Actor, contractId: string) {
  assertClient(actor);
  const contract = await db.contract.findFirst({
    where: {
      id: contractId,
      organizationId: actor.organizationId,
      clientVisible: true,
      status: "DRAFT",
      kind: { in: ["ESTIMATE", "PROPOSAL"] },
    },
  });
  if (!contract) throw new Error("That document is not waiting for approval");
  await db.contract.update({
    where: { id: contract.id },
    data: { status: "ACTIVE", approvedAt: new Date(), approvedById: actor.id },
  });
  await notify(actor.organizationId, "Proposal approved", contract.title, "/portal/proposals");
  await audit(actor.id, "proposal.approve", "Contract", contract.id);
}

export async function requestCancellation(actor: Actor, subscriptionId: string) {
  assertClient(actor);
  const subscription = await db.subscription.findFirst({
    where: { id: subscriptionId, organizationId: actor.organizationId, status: { in: ["TRIALING", "ACTIVE", "PAST_DUE"] } },
  });
  if (!subscription) throw new Error("That subscription cannot be cancelled from this workspace");
  if (subscription.cancellationRequestedAt) throw new Error("A cancellation request is already recorded");
  await db.subscription.update({ where: { id: subscription.id }, data: { cancellationRequestedAt: new Date() } });
  await queueNotice({
    organizationId: actor.organizationId,
    kind: "SUBSCRIPTION_CANCELLATION",
    referenceType: "Subscription",
    referenceId: subscription.id,
    period: "requested",
    title: "Cancellation requested",
    body: "GUUDLE will confirm the cancellation. The subscription stays active until that confirmation.",
    href: "/portal/subscriptions",
  });
  await audit(actor.id, "subscription.cancel.request", "Subscription", subscription.id);
}

export async function placeOrder(actor: Actor, productId: string, quantity: number) {
  assertClient(actor);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error("Quantity must be between 1 and 99");
  const product = await db.product.findFirst({ where: { id: productId, active: true } });
  if (!product) throw new Error("That product is not available");
  const total = centsToDecimalString(moneyToCents(product.price.toString()) * quantity);
  const order = await db.clientOrder.create({
    data: {
      organizationId: actor.organizationId,
      productId: product.id,
      title: product.name,
      quantity,
      total,
      status: "REQUESTED",
    },
  });
  await notify(actor.organizationId, "Order requested", `${product.name} × ${quantity}`, "/portal/orders");
  await audit(actor.id, "order.request", "ClientOrder", order.id);
  return order;
}

export async function markNotificationRead(actor: Actor, notificationId: string) {
  assertClient(actor);
  const note = await db.portalNotification.findFirst({ where: { id: notificationId, organizationId: actor.organizationId } });
  if (!note) throw new Error("Notification not found");
  if (!note.readAt) await db.portalNotification.update({ where: { id: note.id }, data: { readAt: new Date() } });
}

export async function inviteTeammate(actor: Actor, input: { name: string; email: string; accessRole: "CLIENT_ADMIN" | "CLIENT_PROJECT_MEMBER" | "CLIENT_FINANCE" }) {
  assertClient(actor);
  assertCanAssign(actor, input.accessRole);
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error("An account with that email already exists");
  const token = randomBytes(32).toString("base64url");
  await db.invitation.create({
    data: {
      organizationId: actor.organizationId,
      email: input.email,
      name: input.name,
      accessRole: input.accessRole,
      membershipRole: membershipFor(input.accessRole),
      tokenHash: hashSecret(token),
      status: "PENDING",
      invitedById: actor.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
  await audit(actor.id, "team.invite", "Invitation", undefined, { email: input.email, accessRole: input.accessRole });
  return token;
}

export async function updateAccountName(actor: Actor, name: string) {
  assertClient(actor);
  await db.user.update({ where: { id: actor.id, organizationId: actor.organizationId }, data: { name } });
  await audit(actor.id, "account.name", "User", actor.id);
}

export async function updateOrganizationSettings(actor: Actor, input: { timezone: string; currency: string }) {
  assertClient(actor);
  if (!actor.membershipRole || !canManageOrganization(actor.membershipRole)) {
    throw new Error("Only an organization owner or admin can change workspace settings");
  }
  if (!/^(UTC|[A-Za-z_]+\/[A-Za-z_]+)$/.test(input.timezone)) throw new Error("Enter a timezone such as Europe/London");
  if (!["usd", "gbp", "eur"].includes(input.currency)) throw new Error("Choose USD, GBP, or EUR");
  await db.organizationSetting.upsert({
    where: { organizationId: actor.organizationId },
    update: { timezone: input.timezone, currency: input.currency },
    create: { organizationId: actor.organizationId, timezone: input.timezone, currency: input.currency },
  });
  await audit(actor.id, "organization.settings", "Organization", actor.organizationId);
}

export async function changeOwnPassword(actor: Actor, currentPassword: string, nextPassword: string) {
  assertClient(actor);
  const user = await db.user.findFirst({ where: { id: actor.id, organizationId: actor.organizationId } });
  if (!user) throw new Error("Account not found");
  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) throw new Error("Current password is incorrect");
  const passwordHash = await bcrypt.hash(nextPassword, 12);
  await db.user.update({ where: { id: user.id }, data: { passwordHash } });
  await audit(actor.id, "account.password", "User", user.id);
}
