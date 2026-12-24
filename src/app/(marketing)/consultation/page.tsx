import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Alerts } from "@/components/ui";
import { submitConsultation } from "@/features/support/enquiry-actions";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Book a consultation", description: "Request a consultation with GUUDLE. The request is stored in PostgreSQL." };

export default async function ConsultationPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Book a consultation</h1>
      <p className="mt-3 text-sm text-slate-600">Tell us how to reach you. The request is stored for the team. A calendar booking is not created from this form.</p>
      <Alerts {...alerts} />
      <EnquiryForm action={submitConsultation} submitLabel="Request consultation" showPhone phoneRequired showService={false} />
    </div>
  );
}
