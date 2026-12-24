"use client";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="text-2xl font-extrabold text-navy">Something went wrong</h1>
      <p className="mt-3 text-sm text-slate-600">{error.message || "The page could not be loaded."}</p>
      <button className="btn-navy mt-6" type="button" onClick={() => reset()}>Try again</button>
    </div>
  );
}
