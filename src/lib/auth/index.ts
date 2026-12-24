import "server-only";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import type { Role } from "@/lib/permissions";
import type { AccessRole } from "@/lib/permissions/access-role";
import { homeTenant, type MembershipRole } from "@/server/tenancy/policy";
import type { SessionToken } from "@/lib/auth/session-token";
import { issueAuthToken, hashSecret } from "@/server/repositories/tokens";

export type Actor = SessionToken & { membershipRole: MembershipRole; accessRole: AccessRole };

export async function getSession(): Promise<Actor | null> {
  const session = await auth();
  if (!session?.user?.id || !session.sessionKey) return null;
  const stored = await db.session.findUnique({ where: { tokenHash: hashSecret(session.sessionKey) } });
  if (!stored || stored.revokedAt || stored.expiresAt.getTime() < Date.now()) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { organization: true },
  });
  if (!user || user.status !== "ACTIVE") return null;
  const membership = await db.organizationMembership.findFirst({
    where: { userId: user.id, organizationId: user.organizationId },
    include: { organization: true },
  });
  try {
    const tenant = homeTenant(membership ? {
      organizationId: membership.organizationId,
      role: membership.role,
      status: membership.status,
      organizationType: membership.organization.type,
      organizationStatus: membership.organization.status,
    } : null);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      accessRole: user.accessRole,
      organizationId: tenant.organizationId,
      membershipRole: tenant.membershipRole,
    };
  } catch {
    return null;
  }
}

export async function requireUser(roles?: Role[]) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) {
    redirect(user.role === "CLIENT" ? "/portal/dashboard?error=You%20do%20not%20have%20access%20to%20that%20area" : "/admin/dashboard?error=You%20do%20not%20have%20access%20to%20that%20area");
  }
  return user;
}

export { authenticate, clientIp } from "@/lib/auth/credentials";

export async function beginSession(userId: string) {
  const proof = await issueAuthToken(userId, "SESSION_PROOF", 0.1);
  const result = await signIn("credentials", { proof, redirect: false });
  if (result?.error) throw new Error("The session could not be started");
}

export async function clearSessionCookie() {
  const session = await auth();
  if (session?.sessionKey) {
    await db.session.updateMany({
      where: { tokenHash: hashSecret(session.sessionKey), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  await signOut({ redirect: false });
}

export async function revokeOtherSessions(userId: string) {
  const session = await auth();
  const current = session?.sessionKey ? hashSecret(session.sessionKey) : "";
  await db.session.updateMany({
    where: { userId, revokedAt: null, tokenHash: { not: current } },
    data: { revokedAt: new Date() },
  });
}

export function appOrigin() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  return "http://localhost:3000";
}
