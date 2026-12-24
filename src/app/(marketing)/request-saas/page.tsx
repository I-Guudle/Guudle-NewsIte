import { RequestForm } from "@/components/commercial/request-form";
import { Alerts } from "@/components/ui";
import { submitSaasRequest } from "@/features/commercial/actions";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Request a custom SaaS application" };

export default async function RequestSaasPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Request a custom SaaS application</h1>
      <p className="mt-3 text-sm text-slate-600">Describe the business application you want GUUDLE to design, build, and maintain. The price is set later in an authorized quotation. Development fees stay separate from any recurring licence or support subscription.</p>
      <Alerts {...alerts} />
      <RequestForm action={submitSaasRequest} saas categories={["CRM and sales", "Project management", "E-commerce", "Healthcare information", "Inventory", "Booking and appointments", "Fintech", "Customer portal", "Enterprise workflow", "Industry SaaS"]} />
    </div>
  );
}
