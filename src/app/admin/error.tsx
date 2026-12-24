"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card">
      <h1 className="text-xl font-bold text-navy">This workspace could not be loaded</h1>
      <p className="mt-2 text-sm text-slate-600">Confirm PostgreSQL is running and that migrations have been applied.</p>
      <button className="btn-primary mt-4" type="button" onClick={reset}>Try again</button>
    </div>
  );
}
