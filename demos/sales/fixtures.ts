import type { DemoDeal } from "../shared/demo-fixtures";

export const salesStages = ["Qualified", "Proposal", "Won"] as const;

export const salesFixtures: DemoDeal[] = [
  { id: "sample-deal", name: "Sample opportunity", valueCents: 125000, stage: "Qualified" },
];
