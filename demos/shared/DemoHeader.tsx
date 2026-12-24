import Link from "next/link";

export function DemoHeader({ name, trialPath }: { name: string; trialPath: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua">Application demo</p>
        <h1 className="text-3xl font-extrabold text-navy">{name}</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="btn-primary" href={trialPath}>Start 7-Day Free Trial</Link>
        <Link className="btn-ghost" href="/pricing">View Plans</Link>
      </div>
    </div>
  );
}
