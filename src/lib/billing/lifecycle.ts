export const TERMINATION_FLOW = [
  "REQUESTED",
  "ELIGIBILITY_REVIEW",
  "CONTRACT_REVIEW",
  "NOTICE_ISSUED",
  "APPROVAL_PENDING",
  "SCHEDULED",
  "FINAL_CHECKS",
  "COMPLETED",
  "RETENTION_APPLIED",
] as const;

export type TerminationStage = (typeof TERMINATION_FLOW)[number];

const CLOSED_INVOICE = new Set(["DRAFT", "PAID", "VOID", "REFUNDED", "UNCOLLECTIBLE"]);

export function nextTerminationStage(status: string) {
  const index = TERMINATION_FLOW.indexOf(status as TerminationStage);
  if (index < 0 || index >= TERMINATION_FLOW.length - 1) return null;
  return TERMINATION_FLOW[index + 1];
}

export function terminationReadyForCompletion(input: {
  contractsReviewed: boolean;
  invoicesReviewed: boolean;
  projectsReviewed: boolean;
  deliverablesReviewed: boolean;
  subscriptionsReviewed: boolean;
  exportReady: boolean;
  retentionReviewed: boolean;
  noticeSatisfied: boolean;
  disputesClear: boolean;
  dependenciesReviewed: boolean;
  approvalFromOtherAdmin: boolean;
  effectiveDateReached: boolean;
  organizationNameConfirmed: boolean;
}) {
  const blockers: string[] = [];
  if (!input.contractsReviewed) blockers.push("Contractual obligations have not been reviewed");
  if (!input.invoicesReviewed) blockers.push("Unpaid invoices and payment arrangements have not been reviewed");
  if (!input.projectsReviewed) blockers.push("Active projects have not been reviewed");
  if (!input.deliverablesReviewed) blockers.push("Outstanding deliverables have not been reviewed");
  if (!input.subscriptionsReviewed) blockers.push("Active subscriptions have not been reviewed");
  if (!input.exportReady) blockers.push("The data export has not been delivered or waived");
  if (!input.retentionReviewed) blockers.push("Retention obligations have not been reviewed");
  if (!input.noticeSatisfied) blockers.push("The required notice period has not been met");
  if (!input.disputesClear) blockers.push("A dispute still blocks termination");
  if (!input.dependenciesReviewed) blockers.push("Dependencies on other client services have not been reviewed");
  if (!input.approvalFromOtherAdmin) blockers.push("A second administrator has not approved termination");
  if (!input.effectiveDateReached) blockers.push("The effective date has not arrived");
  if (!input.organizationNameConfirmed) blockers.push("The organization name was not confirmed");
  return { ready: blockers.length === 0, blockers };
}

export function retentionPlan(input: { customerDeletionAllowed: boolean }) {
  return {
    deleteCustomerData: false,
    deleteFinancialRecords: false,
    customerDeletionAllowed: input.customerDeletionAllowed,
    retain: ["invoices", "payments", "contracts", "projects", "documents", "audit"],
    note: "Termination closes access. It does not erase financial, contractual, project, or audit records.",
  };
}

export function reactivationDecision(input: {
  paymentVerified: boolean;
  linkedBalanceCents: number;
  otherQualifyingBalanceCents: number;
  serviceStillActive: boolean;
}) {
  if (!input.paymentVerified) return { restore: false, reason: "The payment has not been verified" };
  if (input.linkedBalanceCents > 0) return { restore: false, reason: "The linked invoice still has a balance" };
  if (input.otherQualifyingBalanceCents > 0) return { restore: false, reason: "Another qualifying overdue invoice is still open" };
  if (!input.serviceStillActive) return { restore: false, reason: "The service is no longer contractually active" };
  return { restore: true, reason: "The suspension trigger is resolved" };
}

export function notificationDedupeKey(kind: string, referenceId: string, period: string) {
  return `${kind}:${referenceId}:${period}`;
}

export function serviceAccessBlocked(
  suspensions: { subscriptionId: string | null; scope: string; status: string }[],
  subscriptionId: string,
) {
  return suspensions.some((item) => item.status === "ACTIVE" && (item.scope === "ORGANIZATION" || item.subscriptionId === subscriptionId));
}

export function reminderKind(input: {
  due: Date | null;
  now: number;
  balanceCents: number;
  status: string;
  reminderDaysBefore: number;
  graceDays: number;
  warningDays: number;
}) {
  if (!input.due || input.balanceCents <= 0 || CLOSED_INVOICE.has(input.status)) return null;
  const day = 86_400_000;
  const untilDue = input.due.getTime() - input.now;
  if (untilDue > input.reminderDaysBefore * day) return null;
  if (untilDue > day) return "UPCOMING_DUE";
  if (untilDue >= 0) return "DUE_TODAY";
  const overdueFor = input.now - input.due.getTime();
  const warningStart = Math.max(0, input.graceDays - input.warningDays) * day;
  if (overdueFor >= warningStart && overdueFor < input.graceDays * day) return "FINAL_SUSPENSION_WARNING";
  return "PAYMENT_OVERDUE";
}
