export type DemoTimeline = { id: string; label: string };
export type DemoCustomer = { id: string; name: string; company: string; timeline: DemoTimeline[] };
export type DemoDeal = { id: string; name: string; valueCents: number; stage: string };
export type DemoMilestone = { id: string; name: string; progress: number };
export type DemoTask = { id: string; title: string; owner: string; status: string };
export type DemoLine = { id: string; description: string; quantity: number; rateCents: number };
export type DemoPayment = { id: string; reference: string; amountCents: number; method: string; reconciled: boolean };
export type DemoRule = { id: string; name: string; trigger: string };
export type DemoLog = { id: string; message: string };
export type DemoComment = { id: string; author: string; body: string; approval: string };

export function cloneDemo<T>(value: T): T {
  return structuredClone(value);
}

export function lineTotalCents(lines: DemoLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity * line.rateCents, 0);
}
