export const OPPORTUNITY_FLOW = [
  "SUBMITTED",
  "INITIAL_REVIEW",
  "DISCOVERY",
  "TECHNICAL_ASSESSMENT",
  "PROPOSAL_PREPARATION",
  "PROPOSAL_SENT",
  "CLIENT_REVIEW",
  "NEGOTIATION",
  "APPROVED",
  "CONTRACT_SIGNED",
  "DEPOSIT_PENDING",
  "PROJECT_SETUP",
  "IN_DEVELOPMENT",
  "TESTING",
  "DEPLOYMENT",
  "MAINTENANCE",
] as const;

export type OpportunityStatusName = (typeof OPPORTUNITY_FLOW)[number] | "REJECTED" | "CANCELLED" | "ON_HOLD";

const SIDE = new Set(["REJECTED", "CANCELLED", "ON_HOLD"]);

export function annualSavingsCents(monthlyCents: number, annualCents: number | null) {
  if (annualCents == null || !Number.isInteger(monthlyCents) || !Number.isInteger(annualCents)) return null;
  const savings = monthlyCents * 12 - annualCents;
  return savings > 0 ? savings : null;
}

export function contractedMonthlyCents(input: {
  interval: "MONTHLY" | "ANNUAL";
  lockedUnitCents: number | null;
  monthlyCents: number;
  annualCents: number | null;
}) {
  if (input.lockedUnitCents != null) {
    return input.interval === "ANNUAL" ? Math.round(input.lockedUnitCents / 12) : input.lockedUnitCents;
  }
  if (input.interval === "ANNUAL" && input.annualCents != null) return Math.round(input.annualCents / 12);
  return input.monthlyCents;
}

export function canTransitionOpportunity(from: string, to: string) {
  if (from === to) return true;
  if (from === "REJECTED" || from === "CANCELLED") return false;
  if (SIDE.has(to)) return true;
  if (from === "ON_HOLD") return (OPPORTUNITY_FLOW as readonly string[]).includes(to);
  const start = (OPPORTUNITY_FLOW as readonly string[]).indexOf(from);
  const end = (OPPORTUNITY_FLOW as readonly string[]).indexOf(to);
  return start >= 0 && end === start + 1;
}

export function deliveryMayStart(input: {
  status: string;
  clientApproved: boolean;
  internalApproved: boolean;
  depositCents: number;
  depositPaid: boolean;
}) {
  const ready = ["APPROVED", "CONTRACT_SIGNED", "DEPOSIT_PENDING", "PROJECT_SETUP"].includes(input.status);
  if (!ready || !input.clientApproved || !input.internalApproved) return false;
  if (input.depositCents > 0 && !input.depositPaid) return false;
  return true;
}
