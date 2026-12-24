import Link from "next/link";

export const metadata = { title: "Custom SaaS development" };

export default function CustomSaasPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Custom SaaS development</h1>
      <p className="mt-3 text-slate-600">GUUDLE can design a software product for your organization. The build is quoted. It is not given a made-up monthly price on this page.</p>
      <p className="mt-3 text-sm text-slate-600">If a hosted subscription is agreed later, that recurring charge is a separate commercial record from the development invoices, deposits, and milestones.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-primary" href="/request-a-custom-saas">Request Custom SaaS Development</Link>
        <Link className="btn-navy" href="/request-a-quote">Request a Quote</Link>
        <Link className="btn-ghost" href="/book-a-consultation">Book a Consultation</Link>
      </div>
    </div>
  );
}
