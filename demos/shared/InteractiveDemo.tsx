"use client";

import { useEffect, useMemo, useState } from "react";
import { formatMoney } from "@/lib/utilities/format";
import { automationLogs, automationRules } from "../automation/fixtures";
import { collaborationFixtures } from "../client-collaboration/fixtures";
import { crmFixtures } from "../crm/fixtures";
import { estimateFixtures } from "../estimates/fixtures";
import { invoiceFixtures } from "../invoicing/fixtures";
import { paymentFixtures } from "../payments/fixtures";
import { projectFixtures } from "../project-management/fixtures";
import { proposalFixtures } from "../proposals/fixtures";
import { resolveDemo, type DemoSlug } from "../registry";
import { salesFixtures, salesStages } from "../sales/fixtures";
import { taskFixtures, taskStatuses } from "../task-management/fixtures";
import { timeFixtures } from "../time-tracking/fixtures";
import { cloneDemo, lineTotalCents, type DemoComment, type DemoCustomer, type DemoDeal, type DemoLine, type DemoLog, type DemoMilestone, type DemoPayment, type DemoTask } from "./demo-fixtures";
import { DemoLayout } from "./DemoLayout";

function money(cents: number) {
  return formatMoney(cents, "USD");
}

export function InteractiveDemo({ slug }: { slug: DemoSlug }) {
  const entry = resolveDemo(slug);
  const [resetKey, setResetKey] = useState(0);
  if (!entry) return null;
  return (
    <DemoLayout entry={entry} onReset={() => setResetKey((value) => value + 1)}>
      <DemoScreen key={resetKey} slug={slug} />
    </DemoLayout>
  );
}

function DemoScreen({ slug }: { slug: DemoSlug }) {
  if (slug === "crm") return <CrmDemo />;
  if (slug === "sales") return <SalesDemo />;
  if (slug === "project-management") return <ProjectDemo />;
  if (slug === "task-management") return <TaskDemo />;
  if (slug === "time-tracking") return <TimeDemo />;
  if (slug === "estimates") return <EstimateDemo />;
  if (slug === "proposals") return <ProposalDemo />;
  if (slug === "invoicing") return <InvoiceDemo />;
  if (slug === "payments") return <PaymentsDemo />;
  if (slug === "automation") return <AutomationDemo />;
  return <CollaborationDemo />;
}

function CrmDemo() {
  const [customers, setCustomers] = useState<DemoCustomer[]>(() => cloneDemo(crmFixtures));
  const [selected, setSelected] = useState(customers[0]?.id ?? "");
  const customer = customers.find((item) => item.id === selected) ?? customers[0];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <ul className="space-y-2">
        {customers.map((item) => (
          <li key={item.id}><button className="btn-ghost w-full text-left" type="button" onClick={() => setSelected(item.id)}>{item.name}</button></li>
        ))}
      </ul>
      {customer ? (
        <div>
          <h2 className="font-bold">{customer.name}</h2>
          <p className="text-sm text-slate-600">{customer.company}</p>
          <ol className="mt-3 space-y-2 text-sm">{customer.timeline.map((item) => <li key={item.id}>{item.label}</li>)}</ol>
          <button className="btn-navy mt-3" type="button" onClick={() => setCustomers((current) => current.map((item) => item.id === customer.id ? { ...item, timeline: [...item.timeline, { id: `note-${item.timeline.length}`, label: "Sample follow-up added in this browser" }] } : item))}>Add sample note</button>
        </div>
      ) : null}
    </div>
  );
}

function SalesDemo() {
  const [deals, setDeals] = useState<DemoDeal[]>(() => cloneDemo(salesFixtures));
  return (
    <ul className="space-y-3">
      {deals.map((deal) => (
        <li key={deal.id} className="rounded-xl border border-slate-200 p-3">
          <p className="font-semibold">{deal.name}</p>
          <p className="text-sm text-slate-600">{money(deal.valueCents)} · {deal.stage}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {salesStages.map((stage) => (
              <button key={stage} className="btn-ghost" type="button" onClick={() => setDeals((current) => current.map((item) => item.id === deal.id ? { ...item, stage } : item))}>{stage}</button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ProjectDemo() {
  const [milestones, setMilestones] = useState<DemoMilestone[]>(() => cloneDemo(projectFixtures));
  return (
    <ul className="space-y-3">
      {milestones.map((item) => (
        <li key={item.id}>
          <div className="flex justify-between text-sm"><span>{item.name}</span><span>{item.progress}%</span></div>
          <input className="mt-1 w-full" type="range" min={0} max={100} value={item.progress} onChange={(event) => setMilestones((current) => current.map((row) => row.id === item.id ? { ...row, progress: Number(event.target.value) } : row))} />
        </li>
      ))}
    </ul>
  );
}

function TaskDemo() {
  const [tasks, setTasks] = useState<DemoTask[]>(() => cloneDemo(taskFixtures));
  const [filter, setFilter] = useState("All");
  const visible = tasks.filter((task) => filter === "All" || task.status === filter);
  return (
    <div>
      <label className="text-sm">Filter <select className="field mt-1" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option>{taskStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
      <ul className="mt-4 space-y-2">
        {visible.map((task) => (
          <li key={task.id} className="flex flex-wrap items-center justify-between gap-2">
            <span>{task.title} · {task.owner}</span>
            <select className="field w-auto" value={task.status} onChange={(event) => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, status: event.target.value } : item))}>{taskStatuses.map((status) => <option key={status}>{status}</option>)}</select>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TimeDemo() {
  const initial = timeFixtures;
  const [running, setRunning] = useState(initial.running);
  const [seconds, setSeconds] = useState(initial.seconds);
  const [billable, setBillable] = useState(initial.billable);
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  return (
    <div>
      <p className="text-3xl font-extrabold text-navy">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>
      <p className="text-sm text-slate-600">{billable ? "Marked billable in this demo" : "Marked non-billable in this demo"}. Nothing is saved to a timesheet.</p>
      <div className="mt-3 flex gap-2">
        <button className="btn-primary" type="button" onClick={() => setRunning((value) => !value)}>{running ? "Stop" : "Start"}</button>
        <button className="btn-ghost" type="button" onClick={() => setBillable((value) => !value)}>Toggle billable</button>
      </div>
    </div>
  );
}

function EstimateDemo() {
  const [lines, setLines] = useState<DemoLine[]>(() => cloneDemo(estimateFixtures));
  const [description, setDescription] = useState("Sample line");
  const total = useMemo(() => lineTotalCents(lines), [lines]);
  return (
    <div>
      <ul className="space-y-2 text-sm">{lines.map((line) => <li key={line.id}>{line.description} · {line.quantity} × {money(line.rateCents)}</li>)}</ul>
      <p className="mt-3 font-bold">Sample total {money(total)}</p>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); setLines((current) => [...current, { id: `line-${current.length + 1}`, description, quantity: 1, rateCents: 10000 }]); }}>
        <input className="field" value={description} onChange={(event) => setDescription(event.target.value)} />
        <button className="btn-navy" type="submit">Add sample line</button>
      </form>
    </div>
  );
}

function ProposalDemo() {
  const [proposal, setProposal] = useState(() => cloneDemo(proposalFixtures));
  return (
    <article className="rounded-2xl border border-navy/10 bg-navy p-6 text-white">
      <p className="text-xs uppercase tracking-wide text-aqua">{proposal.version}</p>
      <h2 className="mt-2 text-2xl font-bold">{proposal.title}</h2>
      <p className="mt-3 text-sm text-white/80">{proposal.summary}</p>
      <button className="btn mt-4 bg-white text-navy" type="button" onClick={() => setProposal((current) => ({ ...current, approved: !current.approved }))}>{proposal.approved ? "Sample approval recorded" : "Mark sample approval"}</button>
    </article>
  );
}

function InvoiceDemo() {
  const [invoice, setInvoice] = useState(() => cloneDemo(invoiceFixtures));
  const total = lineTotalCents(invoice.lines);
  const outstanding = Math.max(0, total - invoice.paidCents);
  return (
    <div>
      <p className="font-bold">{invoice.number}</p>
      <ul className="mt-2 text-sm">{invoice.lines.map((line) => <li key={line.id}>{line.description} · {money(line.rateCents)}</li>)}</ul>
      <p className="mt-3 text-sm">Paid {money(invoice.paidCents)} · Outstanding {money(outstanding)}</p>
      <button className="btn-navy mt-3" type="button" onClick={() => setInvoice((current) => ({ ...current, paidCents: Math.min(total, current.paidCents + 25000) }))}>Record sample partial payment</button>
    </div>
  );
}

function PaymentsDemo() {
  const [payments, setPayments] = useState<DemoPayment[]>(() => cloneDemo(paymentFixtures));
  const open = payments.filter((item) => !item.reconciled).reduce((sum, item) => sum + item.amountCents, 0);
  return (
    <div>
      <p className="text-sm text-slate-600">Unreconciled sample balance {money(open)}. No card data is collected and no payment is sent.</p>
      <ul className="mt-3 space-y-2">
        {payments.map((payment) => (
          <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{payment.reference} · {payment.method} · {money(payment.amountCents)}</span>
            <button className="btn-ghost" type="button" onClick={() => setPayments((current) => current.map((item) => item.id === payment.id ? { ...item, reconciled: !item.reconciled } : item))}>{payment.reconciled ? "Reconciled" : "Mark reconciled"}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AutomationDemo() {
  const [logs, setLogs] = useState<DemoLog[]>(() => cloneDemo(automationLogs));
  return (
    <div>
      <ul className="space-y-2 text-sm">{automationRules.map((rule) => <li key={rule.id}><span className="font-semibold">{rule.name}</span> · {rule.trigger}</li>)}</ul>
      <button className="btn-navy mt-3" type="button" onClick={() => setLogs((current) => [...current, { id: `log-${current.length + 1}`, message: "Sample execution recorded in this browser only." }])}>Run sample rule</button>
      <ol className="mt-3 space-y-1 text-sm">{logs.map((log) => <li key={log.id}>{log.message}</li>)}</ol>
    </div>
  );
}

function CollaborationDemo() {
  const [comments, setComments] = useState<DemoComment[]>(() => cloneDemo(collaborationFixtures));
  return (
    <ul className="space-y-3">
      {comments.map((comment) => (
        <li key={comment.id} className="rounded-xl border border-slate-200 p-3 text-sm">
          <p className="font-semibold">{comment.author}</p>
          <p>{comment.body}</p>
          <label className="mt-2 block">Approval
            <select className="field mt-1" value={comment.approval} onChange={(event) => setComments((current) => current.map((item) => item.id === comment.id ? { ...item, approval: event.target.value } : item))}>
              <option>Pending</option>
              <option>Approved</option>
              <option>Changes requested</option>
            </select>
          </label>
        </li>
      ))}
    </ul>
  );
}
