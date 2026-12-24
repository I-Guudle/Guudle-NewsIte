"use client";

import { useMemo, useState } from "react";

type Row = { id: string; title: string; meta: string; state: string };

const BOARDS: Record<string, { states: string[]; rows: Row[] }> = {
  crm: { states: ["Active", "Follow-up"], rows: [{ id: "1", title: "Sample customer", meta: "Primary contact", state: "Active" }, { id: "2", title: "Sample account", meta: "Last note recorded in this demo", state: "Follow-up" }] },
  sales: { states: ["Qualified", "Proposal", "Won"], rows: [{ id: "1", title: "Sample opportunity", meta: "Demo value only", state: "Qualified" }] },
  "project-management": { states: ["Planning", "Active"], rows: [{ id: "1", title: "Sample delivery", meta: "Milestone preview", state: "Planning" }] },
  "task-management": { states: ["To do", "Doing", "Done"], rows: [{ id: "1", title: "Sample task", meta: "Unassigned in this demo", state: "To do" }] },
  "time-tracking": { states: ["Stopped", "Running"], rows: [{ id: "1", title: "Sample timer", meta: "Not saved to a workspace", state: "Stopped" }] },
  estimates: { states: ["Draft", "Approved"], rows: [{ id: "1", title: "Sample estimate", meta: "Line items stay in the browser", state: "Draft" }] },
  proposals: { states: ["Draft", "Sent"], rows: [{ id: "1", title: "Sample proposal", meta: "No client is emailed", state: "Draft" }] },
  invoicing: { states: ["Draft", "Issued"], rows: [{ id: "1", title: "Sample invoice", meta: "No balance is created", state: "Draft" }] },
  payments: { states: ["Unrecorded", "Marked reviewed"], rows: [{ id: "1", title: "Sample receipt", meta: "Card numbers are not collected here", state: "Unrecorded" }] },
  automation: { states: ["Idle", "Logged"], rows: [{ id: "1", title: "Sample rule", meta: "This button only updates the demo log", state: "Idle" }] },
  "client-collaboration": { states: ["Shared", "Approved"], rows: [{ id: "1", title: "Sample file", meta: "No document is uploaded", state: "Shared" }] },
};

export function DemoBoard({ slug, name }: { slug: string; name: string }) {
  const board = BOARDS[slug] ?? BOARDS.crm;
  const [rows, setRows] = useState(board.rows);
  const [query, setQuery] = useState("");
  const visible = useMemo(() => rows.filter((row) => row.title.toLowerCase().includes(query.toLowerCase())), [rows, query]);
  return (
    <div className="card">
      <p className="text-sm text-slate-600">This is demonstration data for {name}. It is not a customer workspace and it is not saved.</p>
      <label className="mt-4 block"><span className="label">Search the demo</span><input className="field" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <ul className="mt-4 space-y-3">
        {visible.map((row) => (
          <li key={row.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-navy">{row.title}</p>
                <p className="text-sm text-slate-600">{row.meta}</p>
              </div>
              <label className="text-sm">
                <span className="sr-only">Demo state</span>
                <select className="field" value={row.state} onChange={(event) => setRows((current) => current.map((item) => item.id === row.id ? { ...item, state: event.target.value } : item))}>
                  {board.states.map((state) => <option key={state}>{state}</option>)}
                </select>
              </label>
            </div>
          </li>
        ))}
        {visible.length === 0 ? <li className="text-sm text-slate-600">No demo rows match that search.</li> : null}
      </ul>
    </div>
  );
}
