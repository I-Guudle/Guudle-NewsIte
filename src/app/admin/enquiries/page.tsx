import { PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";

export const dynamic = "force-dynamic";

export default async function EnquiriesPage() {
  await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const enquiries = await db.contactEnquiry.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <PageTitle title="Enquiries" text="Submissions from the platform contact form. Classic site forms still use the existing Supabase table." />
      <div className="space-y-3">
        {enquiries.map((enquiry) => (
          <article key={enquiry.id} className="card">
            <h2 className="font-bold">{enquiry.name} · {enquiry.email}</h2>
            <p className="text-xs text-slate-500">{enquiry.kind} · {enquiry.company || "No company"}{enquiry.phone ? ` · ${enquiry.phone}` : ""}{enquiry.serviceName ? ` · ${enquiry.serviceName}` : ""} · {formatDate(enquiry.createdAt)}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{enquiry.message}</p>
          </article>
        ))}
        {enquiries.length === 0 ? <p className="text-sm text-slate-500">No enquiries yet.</p> : null}
      </div>
    </div>
  );
}
