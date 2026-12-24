export default function PricingLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12" aria-busy="true" aria-live="polite">
      <p className="text-sm font-semibold text-navy">Loading published plans…</p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {["Starter", "Growth", "Enterprise"].map((name) => (
          <div key={name} className="card h-48 bg-slate-50" />
        ))}
      </div>
    </div>
  );
}
