import "server-only";
import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { assertCan, slugify, type Role } from "@/lib/permissions";
import { assertCanAssign, isAccessRole, legacyRole, membershipFor, type AccessRole } from "@/lib/permissions/access-role";
import { hashSecret } from "@/server/repositories/tokens";
import { randomBytes } from "node:crypto";
import { trialEndsAt } from "@/lib/catalog/modules";
import { queueNotice } from "@/server/services/notices";
import { recordTrialEvent } from "@/server/services/trial-events";

export type Actor = { id: string; role: Role; organizationId: string; accessRole?: AccessRole; membershipRole?: "OWNER" | "ADMIN" | "MEMBER" | "BILLING" | "VIEWER" };

export async function audit(actorId: string | null, action: string, entityType: string, entityId?: string, metadata?: Prisma.InputJsonValue) {
  await db.auditLog.create({
    data: { actorId, action, entityType, entityId, metadata },
  });
}

export async function uniqueSlug(base: string) {
  const root = slugify(base);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const slug = attempt === 0 ? root : `${root}-${attempt + 1}`;
    const existing = await db.organization.findUnique({ where: { slug } });
    if (!existing) return slug;
  }
  return `${root}-${Date.now().toString(36)}`;
}

async function starterPlan() {
  return db.plan.findUnique({ where: { slug: "starter" } });
}

export async function registerClient(input: { name: string; email: string; password: string; company: string; phone?: string; planSlug?: string; billingInterval?: "MONTHLY" | "ANNUAL" }) {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error("An account with that email already exists");
  const passwordHash = await bcrypt.hash(input.password, 12);
  const selected = input.planSlug
    ? await db.plan.findFirst({ where: { slug: input.planSlug, visibility: "PUBLISHED" } })
    : null;
  const plan = selected ?? await starterPlan();
  const billingInterval = input.billingInterval === "ANNUAL" ? "ANNUAL" : "MONTHLY";
  if (plan && billingInterval === "ANNUAL" && !plan.priceAnnual) throw new Error("This plan has no yearly price");
  const unit = plan ? (billingInterval === "ANNUAL" ? plan.priceAnnual : plan.priceMonthly) : null;
  const trialDays = plan?.trialDays ?? 7;
  const email = input.email.toLowerCase();
  const applications = plan && trialDays > 0
    ? await db.catalogueApplication.findMany({ where: { entitlementKey: { in: plan.entitlements }, status: "PUBLISHED", trialAvailable: true } })
    : [];
  if (applications.length) {
    const prior = await db.trialGrant.findFirst({ where: { email, applicationId: { in: applications.map((item) => item.id) } } });
    if (prior) throw new Error("This email has already used a trial for an application included in this plan");
  }
  const slug = await uniqueSlug(input.company);
  const startedAt = new Date();
  const endsAt = trialEndsAt(startedAt, Math.max(trialDays, 0));
  const user = await db.$transaction(async (tx) => {
    const organization = await tx.organization.create({
      data: {
        name: input.company,
        slug,
        type: "CLIENT",
        status: "TRIAL",
        email: input.email,
        phone: input.phone || null,
      },
    });
    const user = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: "CLIENT",
        accessRole: "CLIENT_OWNER",
        organizationId: organization.id,
      },
    });
    await tx.client.create({
      data: {
        organizationId: organization.id,
        companyName: input.company,
        contactName: input.name,
        email: input.email,
        phone: input.phone || null,
      },
    });
    if (plan && unit) {
      const subscription = await tx.subscription.create({
        data: {
          organizationId: organization.id,
          planId: plan.id,
          status: trialDays > 0 ? "TRIALING" : "ACTIVE",
          billingInterval,
          currentPeriodEnd: endsAt,
          trialStartedAt: trialDays > 0 ? startedAt : null,
          trialEndsAt: trialDays > 0 ? endsAt : null,
        },
      });
      if (trialDays > 0) {
        await tx.trialGrant.createMany({
          data: applications.map((application) => ({
            organizationId: organization.id,
            applicationId: application.id,
            subscriptionId: subscription.id,
            email,
            startedAt,
            endsAt,
          })),
        });
        await recordTrialEvent(tx, { organizationId: organization.id, subscriptionId: subscription.id, kind: "STARTED" });
      }
      await tx.subscriptionItem.create({
        data: { subscriptionId: subscription.id, planId: plan.id, quantity: 1, unitAmount: unit },
      });
    }
    await tx.organizationMembership.create({
      data: { organizationId: organization.id, userId: user.id, role: "OWNER" },
    });
    await tx.organizationSetting.create({ data: { organizationId: organization.id } });
    await tx.auditLog.create({
      data: { actorId: user.id, action: "account.register", entityType: "Organization", entityId: organization.id },
    });
    return user;
  });
  if (trialDays > 0) {
    const subscription = await db.subscription.findFirst({ where: { organizationId: user.organizationId, status: "TRIALING" }, orderBy: { createdAt: "desc" } });
    if (subscription) {
      await queueNotice({
        organizationId: user.organizationId,
        kind: "TRIAL_STARTED",
        referenceType: "Subscription",
        referenceId: subscription.id,
        period: "started",
        title: "Trial started",
        body: `The trial runs until ${endsAt.toISOString()}. No payment method is required, and nothing is charged automatically.`,
        href: "/portal/subscriptions",
      });
    }
  }
  return user;
}

export async function createClientAccount(
  actor: Actor,
  input: { name: string; email: string; password: string; company: string; phone?: string },
) {
  assertCan(actor, "clients:write");
  const user = await registerClient(input);
  await audit(actor.id, "client.create", "User", user.id, { company: input.company });
  return user;
}

export async function createStaffInvitation(
  actor: Actor,
  input: { name: string; email: string; accessRole: string; title?: string; department?: string },
) {
  assertCan(actor, "users:manage");
  if (!isAccessRole(input.accessRole)) throw new Error("Choose a valid role");
  assertCanAssign(actor, input.accessRole);
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error("An account with that email already exists");
  const internal = await db.organization.findFirst({ where: { type: "INTERNAL" } });
  if (!internal) throw new Error("The internal GUUDLE organization is missing. Run the database seed");
  const token = randomBytes(32).toString("base64url");
  await db.invitation.create({
    data: {
      organizationId: internal.id,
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
  await audit(actor.id, "team.invite", "Invitation", undefined, { email: input.email, accessRole: input.accessRole, title: input.title || null, department: input.department || null });
  return token;
}

export async function acceptInvitation(token: string, password: string) {
  const row = await db.invitation.findUnique({ where: { tokenHash: hashSecret(token) } });
  if (!row || row.status !== "PENDING" || row.expiresAt.getTime() < Date.now()) {
    throw new Error("This invitation is invalid or expired");
  }
  const existing = await db.user.findUnique({ where: { email: row.email } });
  if (existing) throw new Error("An account with that email already exists");
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: row.name || row.email,
        email: row.email,
        passwordHash,
        role: legacyRole(row.accessRole),
        accessRole: row.accessRole,
        organizationId: row.organizationId,
        memberships: { create: { organizationId: row.organizationId, role: row.membershipRole } },
      },
    });
    await tx.authIdentity.create({ data: { userId: created.id, provider: "password", providerSubject: created.email } });
    await tx.invitation.update({ where: { id: row.id }, data: { status: "ACCEPTED", acceptedAt: new Date() } });
    return created;
  });
  await audit(user.id, "invitation.accept", "User", user.id, { accessRole: row.accessRole });
  return user;
}

export async function setUserStatus(actor: Actor, userId: string, status: "ACTIVE" | "SUSPENDED") {
  assertCan(actor, "users:manage");
  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) throw new Error("Account not found");
  if (actor.role === "CLIENT" && (target.organizationId !== actor.organizationId || !target.accessRole.startsWith("CLIENT_"))) {
    throw new Error("A client user cannot change an internal account");
  }
  if (target.accessRole === "SUPER_ADMIN" && actor.accessRole !== "SUPER_ADMIN") {
    throw new Error("Only a super admin can change a super admin account");
  }
  await db.$transaction([
    db.user.update({ where: { id: target.id }, data: { status } }),
    ...(status === "SUSPENDED" ? [db.session.updateMany({ where: { userId: target.id, revokedAt: null }, data: { revokedAt: new Date() } })] : []),
  ]);
  await audit(actor.id, "account.status", "User", target.id, { status });
}
