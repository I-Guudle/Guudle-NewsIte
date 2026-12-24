import { submitEnquiry } from "@/features/support/enquiry-actions";
import { Alerts } from "@/components/ui";
import { readAlerts } from "@/lib/utilities/page";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const alerts = await readAlerts(searchParams);
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Contact GUUDLE</h1>
      <p className="mt-3 text-sm text-slate-600">This form stores the enquiry in PostgreSQL. The classic website forms still post to the existing Supabase contact flow.</p>
      <Alerts {...alerts} />
      <form action={submitEnquiry} className="card mt-6 space-y-4">
        <label className="block"><span className="label">Name</span><input className="field" name="name" required minLength={2} autoComplete="name" /></label>
        <label className="block"><span className="label">Work email</span><input className="field" type="email" name="email" required autoComplete="email" /></label>
        <label className="block"><span className="label">Company</span><input className="field" name="company" autoComplete="organization" /></label>
        <label className="block"><span className="label">How can we help?</span><textarea className="field min-h-32" name="message" required minLength={10} /></label>
        <button className="btn-primary" type="submit">Send enquiry</button>
      </form>
    </div>
  );
}
