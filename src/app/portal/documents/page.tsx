import { portalUploadAction } from "@/features/support/portal-actions";
import { Alerts, PageTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utilities/format";
import { readAlerts } from "@/lib/utilities/page";

export const dynamic = "force-dynamic";

export default async function PortalDocuments({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser(["CLIENT"]);
  const alerts = await readAlerts(searchParams);
  const documents = await db.document.findMany({ where: { organizationId: user.organizationId, clientVisible: true }, orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageTitle title="Documents" text="PDF, PNG, JPEG, WebP, or text files up to 5 MB." />
      <Alerts {...alerts} />
      <form action={portalUploadAction} className="card mb-6 flex flex-wrap items-end gap-3">
        <label><span className="label">File</span><input className="field" type="file" name="file" required accept=".pdf,.png,.jpg,.jpeg,.webp,.txt" /></label>
        <button className="btn-primary" type="submit">Upload</button>
      </form>
      <ul className="space-y-2 text-sm">
        {documents.map((document) => (
          <li key={document.id} className="card flex justify-between"><span>{document.name}<br /><span className="text-slate-500">{formatDate(document.createdAt)}</span></span><a className="btn-ghost" href={`/api/documents/${document.id}`}>Download</a></li>
        ))}
      </ul>
    </div>
  );
}
