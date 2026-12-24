import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Alerts } from "@/components/ui";
import { submitQuote } from "@/features/support/enquiry-actions";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Request a quote", description: "Ask GUUDLE for a quote. The request is stored in PostgreSQL." };

export default async function QuotePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Request a quote</h1>
      <p className="mt-3 text-sm text-slate-600">This form writes a quote request to PostgreSQL. The GUUDLE team reads it in the admin workspace.</p>
      <Alerts {...alerts} />
      <EnquiryForm action={submitQuote} submitLabel="Send quote request" showPhone showService />
    </div>
  );
}
