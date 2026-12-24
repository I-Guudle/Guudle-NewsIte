import { outstandingForInvoices } from "@/features/billing/queries";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";

export async function reportingSnapshot() {
  const [invoices, projects, tickets] = await Promise.all([
    db.invoice.findMany({ include: { payments: true } }),
    db.project.groupBy({ by: ["status"], _count: true }),
    db.supportTicket.groupBy({ by: ["status"], _count: true }),
  ]);
  const outstanding = outstandingForInvoices(invoices);
  const collected = invoices
    .flatMap((invoice) => invoice.payments)
    .filter((payment) => payment.status === "SUCCEEDED")
    .reduce((sum, payment) => sum + moneyToCents(payment.amount.toString()), 0);
  return { outstanding, collected, projects, tickets };
}
