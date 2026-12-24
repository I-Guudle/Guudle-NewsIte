type CoarseRole = "SUPER_ADMIN" | "ADMIN" | "STAFF" | "CLIENT";

export const ACCESS_ROLES = [
  "SUPER_ADMIN",
  "SYSTEM_ADMINISTRATOR",
  "OPERATIONS_MANAGER",
  "PROJECT_MANAGER",
  "FINANCE_MANAGER",
  "FINANCE_STAFF",
  "SALES_MANAGER",
  "SUPPORT_AGENT",
  "DELIVERY_STAFF",
  "CLIENT_OWNER",
  "CLIENT_ADMIN",
  "CLIENT_PROJECT_MEMBER",
  "CLIENT_FINANCE",
  "AUDITOR",
] as const;

export type AccessRole = (typeof ACCESS_ROLES)[number];

export const CLIENT_ACCESS_ROLES = ["CLIENT_OWNER", "CLIENT_ADMIN", "CLIENT_PROJECT_MEMBER", "CLIENT_FINANCE"] as const;
export const CLIENT_INVITE_ROLES = ["CLIENT_ADMIN", "CLIENT_PROJECT_MEMBER", "CLIENT_FINANCE"] as const;
export const INTERNAL_INVITE_ROLES = [
  "SYSTEM_ADMINISTRATOR",
  "OPERATIONS_MANAGER",
  "PROJECT_MANAGER",
  "FINANCE_MANAGER",
  "FINANCE_STAFF",
  "SALES_MANAGER",
  "SUPPORT_AGENT",
  "DELIVERY_STAFF",
  "AUDITOR",
] as const;

const ALL = [
  "clients:write",
  "team:write",
  "projects:write",
  "tasks:write",
  "time:write",
  "invoices:write",
  "invoices:void",
  "invoices:refund",
  "subscriptions:write",
  "tickets:triage",
  "tickets:create",
  "documents:write",
  "reports:read",
  "audit:read",
  "billing:pay",
  "contracts:write",
  "catalog:write",
  "enquiries:read",
  "finance:view",
  "settings:manage",
  "users:manage",
  "records:archive",
] as const;

export type AccessPermission = (typeof ALL)[number];

const MATRIX: Record<AccessRole, readonly AccessPermission[]> = {
  SUPER_ADMIN: ALL,
  SYSTEM_ADMINISTRATOR: [
    "clients:write", "team:write", "projects:write", "tasks:write", "time:write",
    "tickets:triage", "documents:write", "reports:read", "audit:read", "contracts:write",
    "catalog:write", "enquiries:read", "settings:manage", "users:manage", "records:archive",
  ],
  OPERATIONS_MANAGER: [
    "clients:write", "projects:write", "tasks:write", "time:write", "tickets:triage",
    "documents:write", "reports:read", "contracts:write", "enquiries:read", "records:archive",
  ],
  PROJECT_MANAGER: ["projects:write", "tasks:write", "time:write", "documents:write", "contracts:write"],
  FINANCE_MANAGER: [
    "invoices:write", "invoices:void", "invoices:refund", "subscriptions:write",
    "reports:read", "finance:view", "billing:pay",
  ],
  FINANCE_STAFF: ["invoices:write", "reports:read", "finance:view"],
  SALES_MANAGER: ["clients:write", "contracts:write", "enquiries:read", "reports:read"],
  SUPPORT_AGENT: ["tickets:triage", "tickets:create", "documents:write"],
  DELIVERY_STAFF: ["projects:write", "tasks:write", "time:write", "documents:write"],
  CLIENT_OWNER: ["tickets:create", "documents:write", "billing:pay", "users:manage", "finance:view"],
  CLIENT_ADMIN: ["tickets:create", "documents:write", "users:manage"],
  CLIENT_PROJECT_MEMBER: ["tickets:create", "documents:write"],
  CLIENT_FINANCE: ["billing:pay", "finance:view", "reports:read"],
  AUDITOR: ["reports:read", "audit:read", "enquiries:read", "finance:view"],
};

const DOTTED: Record<AccessRole, readonly string[]> = {
  SUPER_ADMIN: ["clients.view", "clients.manage", "projects.view", "projects.manage", "billing.view", "invoices.manage", "payments.record", "payments.refund", "subscriptions.manage", "accounts.suspend", "accounts.reactivate", "accounts.terminate", "users.manage", "roles.manage", "settings.manage", "audit_logs.view"],
  SYSTEM_ADMINISTRATOR: ["clients.view", "clients.manage", "projects.view", "projects.manage", "users.manage", "roles.manage", "settings.manage", "audit_logs.view", "accounts.terminate"],
  OPERATIONS_MANAGER: ["clients.view", "clients.manage", "projects.view", "projects.manage"],
  PROJECT_MANAGER: ["projects.view", "projects.manage", "clients.view"],
  FINANCE_MANAGER: ["clients.view", "billing.view", "invoices.manage", "payments.record", "payments.refund", "subscriptions.manage", "accounts.suspend", "accounts.reactivate"],
  FINANCE_STAFF: ["clients.view", "billing.view", "invoices.manage", "payments.record"],
  SALES_MANAGER: ["clients.view", "clients.manage"],
  SUPPORT_AGENT: ["clients.view"],
  DELIVERY_STAFF: ["projects.view", "projects.manage", "clients.view"],
  CLIENT_OWNER: ["billing.view"],
  CLIENT_ADMIN: [],
  CLIENT_PROJECT_MEMBER: [],
  CLIENT_FINANCE: ["billing.view"],
  AUDITOR: ["billing.view", "audit_logs.view", "clients.view"],
};

export function allows(accessRole: AccessRole | undefined, permission: string) {
  if (!accessRole) return false;
  return DOTTED[accessRole].includes(permission);
}

export function isAccessRole(value: string): value is AccessRole {
  return (ACCESS_ROLES as readonly string[]).includes(value);
}

export function isClientAccess(role: AccessRole) {
  return (CLIENT_ACCESS_ROLES as readonly AccessRole[]).includes(role);
}

export function roleAllows(role: AccessRole, permission: AccessPermission) {
  return MATRIX[role].includes(permission);
}

export function legacyRole(role: AccessRole): CoarseRole {
  if (role === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (role === "SYSTEM_ADMINISTRATOR") return "ADMIN";
  if (isClientAccess(role)) return "CLIENT";
  return "STAFF";
}

export function membershipFor(role: AccessRole): "OWNER" | "ADMIN" | "MEMBER" | "BILLING" | "VIEWER" {
  if (role === "SUPER_ADMIN" || role === "CLIENT_OWNER") return "OWNER";
  if (role === "SYSTEM_ADMINISTRATOR" || role === "CLIENT_ADMIN") return "ADMIN";
  if (role === "FINANCE_MANAGER" || role === "FINANCE_STAFF" || role === "CLIENT_FINANCE") return "BILLING";
  if (role === "AUDITOR") return "VIEWER";
  return "MEMBER";
}

export function assertCanAssign(actor: { role: CoarseRole; accessRole?: AccessRole }, target: AccessRole) {
  const actorRole = actor.accessRole ?? fallbackAccess(actor.role);
  if (isClientAccess(actorRole)) {
    if (!roleAllows(actorRole, "users:manage")) throw new Error("You do not have permission to invite people");
    if (!(CLIENT_INVITE_ROLES as readonly AccessRole[]).includes(target)) {
      throw new Error("A client user cannot grant internal staff privileges");
    }
    return;
  }
  if (!roleAllows(actorRole, "users:manage")) throw new Error("You do not have permission to invite people");
  if (isClientAccess(target)) throw new Error("Client invitations are sent from that organization's workspace");
  if (target === "SUPER_ADMIN" || (target === "SYSTEM_ADMINISTRATOR" && actorRole !== "SUPER_ADMIN")) {
    throw new Error("Only a super admin can grant system administration");
  }
}

export function canViewOrgFinance(actor: { role: CoarseRole; accessRole?: AccessRole; organizationId: string }, organizationId: string) {
  const access = actor.accessRole ?? fallbackAccess(actor.role);
  if (access === "PROJECT_MANAGER") return false;
  const allowed = roleAllows(access, "finance:view") || roleAllows(access, "invoices:write");
  if (!allowed) return false;
  if (isClientAccess(access)) return actor.organizationId === organizationId;
  return true;
}

function fallbackAccess(role: CoarseRole): AccessRole {
  if (role === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (role === "ADMIN") return "SYSTEM_ADMINISTRATOR";
  if (role === "CLIENT") return "CLIENT_OWNER";
  return "DELIVERY_STAFF";
}
