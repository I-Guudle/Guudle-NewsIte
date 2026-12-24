import Link from "next/link";
import { AppFrame } from "@/components/layout/shells";
import { requireUser } from "@/lib/auth";
import { remainingTrial } from "@/lib/catalog/modules";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { canViewOrgFinance } from "@/lib/permissions/access-role";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["CLIENT"]);
  const record = await db.user.findFirst({ where: { id: user.id, organizationId: user.organizationId }, select: { canViewTime: true } });
  const suspensions = await db.serviceSuspension.findMany({ where: { organizationId: user.organizationId, status: "ACTIVE" }, include: { subscription: { include: { plan: true } } } });
  const trial = await db.subscription.findFirst({ where: { organizationId: user.organizationId, status: "TRIALING" }, orderBy: { createdAt: "desc" } });
  const remaining = trial ? remainingTrial(trial.trialEndsAt) : null;
  const links = [
    { href: "/portal/dashboard", label: "Dashboard" },
    { href: "/portal/organization", label: "My Organization" },
    { href: "/portal/projects", label: "My Projects" },
    { href: "/portal/requests", label: "Requests" },
    { href: "/portal/tasks", label: "Tasks" },
    ...(record?.canViewTime ? [{ href: "/portal/time", label: "Time Reports" }] : []),
    { href: "/portal/services", label: "Products and Services" },
    { href: "/portal/subscriptions", label: "Subscriptions" },
    { href: "/portal/orders", label: "Orders" },
    { href: "/portal/proposals", label: "Estimates and Proposals" },
    { href: "/portal/contracts", label: "Contracts" },
    ...(canViewOrgFinance(user, user.organizationId) ? [
      { href: "/portal/invoices", label: "Invoices" },
      { href: "/portal/payments", label: "Payments" },
      { href: "/portal/payment-methods", label: "Payment Methods" },
    ] : []),
    { href: "/portal/documents", label: "Documents" },
    { href: "/portal/support", label: "Support Tickets" },
    { href: "/portal/notifications", label: "Notifications" },
    ...(can(user.role, "reports:read", user.accessRole) || can(user.role, "finance:view", user.accessRole) ? [{ href: "/portal/reports", label: "Reports" }] : []),
    ...(can(user.role, "users:manage", user.accessRole) ? [{ href: "/portal/team", label: "Team Members" }] : []),
    { href: "/portal/account", label: "My Account" },
    { href: "/portal/security", label: "Security" },
    ...(can(user.role, "users:manage", user.accessRole) ? [{ href: "/portal/settings", label: "Settings" }] : []),
  ];
  return (
    <AppFrame home="/portal/dashboard" title="Client portal" subtitle="Your GUUDLE workspace" user={user} links={links}>
      {remaining ? (
        <p className="mb-4 rounded-xl border border-aqua/30 bg-white px-3 py-2 text-sm text-navy">
          {remaining.label}. <Link className="font-semibold text-aqua" href="/portal/upgrade">Upgrade before the trial ends</Link>
        </p>
      ) : null}
      {suspensions.length > 0 ? (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          {suspensions.map((item) => item.subscription?.plan.name ?? "A subscription").join(", ")} is suspended because of an unpaid subscription invoice. Invoices, payments, and support stay available. Other paid services are not closed by this suspension.
        </p>
      ) : null}
      {children}
    </AppFrame>
  );
}
