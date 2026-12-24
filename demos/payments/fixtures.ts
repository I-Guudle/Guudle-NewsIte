import type { DemoPayment } from "../shared/demo-fixtures";

export const paymentFixtures: DemoPayment[] = [
  { id: "pay-1", reference: "DEMO-TRANSFER", amountCents: 50000, method: "Sample bank transfer", reconciled: false },
  { id: "pay-2", reference: "DEMO-CARD", amountCents: 150000, method: "Sample card receipt", reconciled: true },
];
