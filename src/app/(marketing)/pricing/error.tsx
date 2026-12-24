"use client";

export default function PricingError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-extrabold text-navy">Pricing could not be loaded</h1>
      <p className="mt-3 text-sm text-slate-600">The published plans could not be read from the database. No prices were invented for this page.</p>
      <button className="btn-navy mt-6" type="button" onClick={() => reset()}>Try again</button>
    </div>
  );
}
