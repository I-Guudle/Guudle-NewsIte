import Link from "next/link";

const links = [
  ["Overview", "/admin/super-admin"],
  ["Clients", "/admin/super-admin/clients"],
  ["Organizations", "/admin/super-admin/organizations"],
  ["Subscriptions", "/admin/super-admin/subscriptions"],
  ["Pricing plans", "/admin/super-admin/pricing-plans"],
  ["Applications", "/admin/super-admin/applications"],
  ["Invoices", "/admin/super-admin/invoices"],
  ["Payments", "/admin/super-admin/payments"],
  ["Overdue", "/admin/super-admin/overdue-accounts"],
  ["Suspensions", "/admin/super-admin/suspensions"],
  ["Terminations", "/admin/super-admin/terminations"],
  ["Custom projects", "/admin/super-admin/custom-projects"],
  ["Custom SaaS", "/admin/super-admin/custom-saas"],
  ["Reports", "/admin/super-admin/reports"],
  ["Users and roles", "/admin/super-admin/users-and-roles"],
  ["Audit logs", "/admin/super-admin/audit-logs"],
  ["Settings", "/admin/super-admin/settings"],
];

export function SuperNav() {
  return (
    <nav className="mb-6 flex flex-wrap gap-2 text-sm" aria-label="Super Admin sections">
      {links.map(([label, href]) => (
        <Link key={href} className="btn-ghost" href={href}>{label}</Link>
      ))}
    </nav>
  );
}
