import { notFound } from "next/navigation";
import { PageTitle, StatusPill } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function ProposalsAdminPage() {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  if (!can(user.role, "clients:write", user.accessRole)) notFound();
  const proposals = await db.proposal.findMany({ include: { organization: true, estimates: true }, orderBy: { createdAt: "desc" }, take: 80 });
  return (
    <div>
      <PageTitle title="Proposals" text="Proposal totals live on the related estimate lines. A draft is not an accepted contract." />
      <ul className="space-y-2 text-sm">{proposals.map((proposal) => <li key={proposal.id} className="card">{proposal.organization.name} · {proposal.title} · <StatusPill value={proposal.status} /> · {proposal.estimates.length} estimates</li>)}{proposals.length === 0 ? <li>No proposals yet.</li> : null}</ul>
    </div>
  );
}
