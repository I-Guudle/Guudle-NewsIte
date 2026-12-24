import Link from "next/link";

export const metadata = {
  title: "About GUUDLE",
  description: "Guudle IT Solutions has been on the IT market since 2001.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-navy">About GUUDLE</h1>
      <p className="mt-4 text-slate-700">
        Guudle IT Solutions has been on the IT market since 2001. The published company page describes a technology and digital transformation company helping organisations design, build, modernise, and scale reliable digital solutions.
      </p>
      <p className="mt-4 text-slate-600">
        The London office published on that page is 70 Alie Street, London E1 8PZ. Contact details published there are info@guudle.com and +44 7908 727559.
      </p>
      <p className="mt-4 text-slate-600">
        Client delivery inside this platform is tracked per workspace after sign-in: projects, contracts, invoices, subscriptions, and support.
      </p>
      <Link href="/pages/about.html" className="btn-navy mt-6">Read the full about page</Link>
    </div>
  );
}
