const CLOSED = new Set(["DRAFT", "PAID", "VOID", "REFUNDED", "UNCOLLECTIBLE"]);

export type WatchLabel = "Active" | "Trial" | "Payment Due" | "Overdue" | "Suspension Pending" | "Temporarily Suspended" | "Termination Pending" | "Terminated" | "Cancelled Subscription";

export function accountWatchLabel(input: {
  organizationStatus: string;
  terminationPending: boolean;
  suspensionActive: boolean;
  suspensionScheduled: boolean;
  overdue: boolean;
  paymentDue: boolean;
  trial: boolean;
  cancelledOnly: boolean;
}): WatchLabel {
  if (input.organizationStatus === "TERMINATED") return "Terminated";
  if (input.terminationPending) return "Termination Pending";
  if (input.suspensionActive || input.organizationStatus === "SUSPENDED") return "Temporarily Suspended";
  if (input.suspensionScheduled) return "Suspension Pending";
  if (input.overdue) return "Overdue";
  if (input.paymentDue) return "Payment Due";
  if (input.cancelledOnly) return "Cancelled Subscription";
  if (input.trial) return "Trial";
  return "Active";
}

export function daysOverdue(due: Date | null, balanceCents: number, status: string, now = Date.now()) {
  if (!due || balanceCents <= 0 || CLOSED.has(status)) return 0;
  const elapsed = now - due.getTime();
  return elapsed > 0 ? Math.floor(elapsed / 86_400_000) : 0;
}

export function suspensionEligibility(input: {
  purpose: string;
  status: string;
  balanceCents: number;
  dueDate: Date | null;
  now: number;
  graceDays: number;
  warningSent: boolean;
  requireWarning: boolean;
  eligiblePurposes: string[];
  blockedReview: boolean;
  alreadySuspended: boolean;
  organizationStatus: string;
}) {
  const blockers: string[] = [];
  if (!input.eligiblePurposes.includes(input.purpose)) blockers.push("This invoice type is outside the suspension policy");
  if (CLOSED.has(input.status) || input.balanceCents <= 0) blockers.push("The invoice has no unpaid collectible balance");
  if (!input.dueDate || input.dueDate.getTime() + input.graceDays * 86_400_000 > input.now) blockers.push("The grace period has not ended");
  if (input.requireWarning && !input.warningSent) blockers.push("The required warning has not been recorded");
  if (input.blockedReview) blockers.push("A dispute, payment arrangement, or exemption is open");
  if (input.alreadySuspended) blockers.push("This subscription is already suspended");
  if (input.organizationStatus === "TERMINATED") blockers.push("The organization is terminated");
  return { eligible: blockers.length === 0, blockers };
}
