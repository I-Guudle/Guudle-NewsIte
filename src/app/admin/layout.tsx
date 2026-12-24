import { AppFrame } from "@/components/layout/shells";
import { requireUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { allows } from "@/lib/permissions/access-role";

export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const links = [
    { href: "/admin/dashboard", label: "Overview" },
    { href: "/admin/super-admin", label: "Super Admin", show: user.accessRole === "SUPER_ADMIN" || allows(user.accessRole, "settings.manage") },
    { href: "/admin/clients", label: "Clients" },
    { href: "/admin/organizations", label: "Organizations" },
    { href: "/admin/projects", label: "Projects" },
    { href: "/admin/tasks", label: "Tasks" },
    { href: "/admin/products", label: "Products", show: can(user.role, "catalog:write", user.accessRole) },
    { href: "/admin/services", label: "Services", show: can(user.role, "catalog:write", user.accessRole) },
    { href: "/admin/plans", label: "Plans", show: can(user.role, "subscriptions:write", user.accessRole) },
    { href: "/admin/offerings", label: "Solution pricing", show: can(user.role, "catalog:write", user.accessRole) },
    { href: "/admin/opportunities", label: "Opportunities", show: can(user.role, "clients:write", user.accessRole) },
    { href: "/admin/custom-projects", label: "Custom projects", show: can(user.role, "clients:write", user.accessRole) },
    { href: "/admin/custom-saas", label: "Custom SaaS", show: can(user.role, "clients:write", user.accessRole) },
    { href: "/admin/proposals", label: "Proposals", show: can(user.role, "clients:write", user.accessRole) },
    { href: "/admin/subscriptions", label: "Subscriptions", show: can(user.role, "subscriptions:write", user.accessRole) || can(user.role, "finance:view", user.accessRole) },
    { href: "/admin/finance", label: "Finance", show: can(user.role, "finance:view", user.accessRole) || can(user.role, "invoices:write", user.accessRole) },
    { href: "/admin/invoices", label: "Invoices", show: can(user.role, "finance:view", user.accessRole) || can(user.role, "invoices:write", user.accessRole) },
    { href: "/admin/payments", label: "Payments", show: can(user.role, "finance:view", user.accessRole) || can(user.role, "invoices:write", user.accessRole) },
    { href: "/admin/contracts", label: "Contracts" },
    { href: "/admin/team", label: "Team", show: can(user.role, "users:manage", user.accessRole) },
    { href: "/admin/reports", label: "Reports", show: can(user.role, "reports:read", user.accessRole) },
    { href: "/admin/support", label: "Support" },
    { href: "/admin/documents", label: "Documents" },
    { href: "/admin/audit-logs", label: "Audit", show: can(user.role, "audit:read", user.accessRole) },
    { href: "/admin/settings", label: "Settings", show: can(user.role, "settings:manage", user.accessRole) },
    { href: "/admin/security", label: "Security" },
  ].filter((link) => link.show !== false);

  return (
    <AppFrame home="/admin/dashboard" title="GUUDLE Admin" subtitle="Day-to-day operations" user={user} links={links}>
      {children}
    </AppFrame>
  );
}
