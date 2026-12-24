import Link from "next/link";

export const metadata = { title: "Custom software development" };

export default function CustomSoftwarePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">Custom software development</h1>
      <p className="mt-3 text-slate-600">GUUDLE designs and builds software for a specific business process. The price is set in a quotation after the work is understood. This service is not sold as a fixed monthly subscription.</p>
      <p className="mt-3 text-sm text-slate-600">A request does not start delivery. Work begins after the quotation, the required approvals, and any agreed deposit. Those project payments stay separate from any software subscription the same client may hold.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-primary" href="/request-a-project">Request a Project</Link>
        <Link className="btn-navy" href="/request-a-quote">Request a Quote</Link>
        <Link className="btn-ghost" href="/book-a-consultation">Book a Consultation</Link>
      </div>
    </div>
  );
}
