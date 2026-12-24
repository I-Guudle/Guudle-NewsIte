import type { ReactNode } from "react";
import type { DemoEntry } from "../registry";
import { DemoBanner } from "./DemoBanner";
import { DemoHeader } from "./DemoHeader";
import { DemoSidebar } from "./DemoSidebar";

export function DemoLayout({ entry, onReset, children }: { entry: DemoEntry; onReset: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 lg:grid-cols-[220px_1fr]">
      <DemoSidebar current={entry.slug} />
      <div className="space-y-4">
        <DemoBanner />
        <DemoHeader name={entry.name} trialPath={entry.trialPath} />
        <div className="card space-y-4">{children}</div>
        <button className="btn-ghost" type="button" onClick={onReset}>Reset demo</button>
      </div>
    </div>
  );
}
