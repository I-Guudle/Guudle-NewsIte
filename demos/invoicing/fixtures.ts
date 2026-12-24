import type { DemoLine } from "../shared/demo-fixtures";

export const invoiceFixtures = {
  number: "DEMO-1001",
  lines: [{ id: "inv-1", description: "Sample retainer", quantity: 1, rateCents: 200000 }] as DemoLine[],
  paidCents: 50000,
};
