import { RequestForm } from "@/components/commercial/request-form";
import { Alerts } from "@/components/ui";
import { submitProjectRequest } from "@/features/commercial/actions";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Request a project" };

export default async function RequestProjectPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Request a project</h1>
      <p className="mt-3 text-sm text-slate-600">Tell GUUDLE about a website, application, integration, or other custom-priced piece of work. The request is stored for sales review. Delivery starts only after a quotation, approval, and any agreed deposit.</p>
      <Alerts {...alerts} />
      <RequestForm action={submitProjectRequest} categories={["Business website", "E-commerce platform", "Mobile application", "Enterprise software", "Custom CRM", "Hospital management", "Government information system", "Business automation", "API and integrations", "Cloud infrastructure", "Bespoke SaaS"]} />
    </div>
  );
}
