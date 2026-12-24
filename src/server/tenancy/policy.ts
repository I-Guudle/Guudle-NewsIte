export const MEMBERSHIP_ROLES = ["OWNER", "ADMIN", "MEMBER", "BILLING", "VIEWER"] as const;
export type MembershipRole = (typeof MEMBERSHIP_ROLES)[number];

export type MembershipRecord = {
  organizationId: string;
  role: MembershipRole;
  status: "ACTIVE" | "SUSPENDED";
  organizationType: "INTERNAL" | "CLIENT";
  organizationStatus: "ACTIVE" | "SUSPENDED" | "TRIAL" | "TERMINATED";
};

export function homeTenant(membership: MembershipRecord | null) {
  if (!membership || membership.status !== "ACTIVE") {
    throw new Error("This account is not a member of an active organization");
  }
  if (membership.organizationStatus === "TERMINATED") {
    throw new Error("This workspace is closed");
  }
  return { organizationId: membership.organizationId, membershipRole: membership.role };
}

export function tenantForWrite(
  actor: { role: string; organizationId: string },
  requestedOrganizationId: string | undefined,
  target: { id: string; type: string } | null,
) {
  if (actor.role === "CLIENT") {
    if (requestedOrganizationId && requestedOrganizationId !== actor.organizationId) {
      throw new Error("You do not have permission to do that");
    }
    return actor.organizationId;
  }
  if (actor.role !== "SUPER_ADMIN" && actor.role !== "ADMIN" && actor.role !== "STAFF") {
    throw new Error("You do not have permission to do that");
  }
  if (!requestedOrganizationId || !target || target.id !== requestedOrganizationId || target.type !== "CLIENT") {
    throw new Error("Choose a client workspace");
  }
  return target.id;
}

export function canManageOrganization(role: MembershipRole) {
  return role === "OWNER" || role === "ADMIN";
}

export function canWriteInTenant(role: MembershipRole) {
  return role === "OWNER" || role === "ADMIN" || role === "MEMBER";
}
