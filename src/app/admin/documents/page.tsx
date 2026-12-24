import { uploadDocumentAction } from "@/features/clients/admin-actions";
import { documentGrantAction } from "@/features/clients/operations-actions";
import { Alerts, PageTitle } from "@/components/ui";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  const [documents, orgs] = await Promise.all([
    db.document.findMany({ include: { organization: true, uploadedBy: true }, orderBy: { createdAt: "desc" } }),
    db.organization.findMany({ where: { type: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageTitle title="Documents" text="Files are stored on the private disk, not inside PostgreSQL. Downloads require a signed-in user who belongs to that workspace." />
      <Alerts {...alerts} />
      <form action={uploadDocumentAction} className="card mb-6 grid gap-3 md:grid-cols-2">
        <label><span className="label">Client</span><select className="field" name="organizationId" required><option value="">Select</option>{orgs.map((org) => <option key={org.id} value={org.id}>{org.name}</option>)}</select></label>
        <label><span className="label">File</span><input className="field" type="file" name="file" required accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,application/pdf,image/png,image/jpeg,image/webp,text/plain" /></label>
        <button className="btn-primary" type="submit">Upload</button>
      </form>
      <ul className="space-y-2 text-sm">
        {documents.map((document) => (
          <li key={document.id} className="card flex items-center justify-between gap-3">
            <span>{document.name}<br /><span className="text-slate-500">{document.organization.name} · {document.uploadedBy.name} · {formatDate(document.createdAt)}</span></span>
            <span className="flex gap-2">
              <a className="btn-ghost" href={`/api/documents/${document.id}`}>Download</a>
              <form action={documentGrantAction}><input type="hidden" name="documentId" value={document.id} /><button className="btn-ghost" type="submit">15-minute link</button></form>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
