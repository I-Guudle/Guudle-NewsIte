import { notFound } from "next/navigation";
import { SuperNav } from "@/components/admin/super-nav";
import { requireUser } from "@/lib/auth";
import { allows } from "@/lib/permissions/access-role";

export const dynamic = "force-dynamic";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (user.accessRole !== "SUPER_ADMIN" && !allows(user.accessRole, "settings.manage")) notFound();
  return (
    <div>
      <SuperNav />
      {children}
    </div>
  );
}
