"use client";

export default function PortalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card">
      <h1 className="text-xl font-bold">Your workspace could not be loaded</h1>
      <button className="btn-primary mt-4" type="button" onClick={reset}>Try again</button>
    </div>
  );
}
