import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-3xl font-extrabold text-navy">Page not found</h1>
      <p className="mt-3 text-slate-600">That address is not part of the GUUDLE platform.</p>
      <Link href="/" className="btn-navy mt-6">Back home</Link>
    </div>
  );
}
