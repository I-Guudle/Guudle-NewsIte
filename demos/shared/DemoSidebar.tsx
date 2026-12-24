import Link from "next/link";
import { demoRegistry, type DemoSlug } from "../registry";

export function DemoSidebar({ current }: { current: DemoSlug }) {
  return (
    <nav className="card h-fit text-sm" aria-label="Demo applications">
      <p className="font-bold text-navy">Demos</p>
      <ul className="mt-3 space-y-1">
        {Object.values(demoRegistry).filter((entry) => entry.enabled).map((entry) => (
          <li key={entry.slug}>
            <Link className={entry.slug === current ? "font-semibold text-aqua" : "text-slate-700"} href={entry.demoPath}>{entry.name}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
