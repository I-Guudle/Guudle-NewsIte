import { moneyToCents, outstandingCents, paidCentsFromPayments, type InvoiceStatus } from "@/lib/permissions";

export function outstandingForInvoices(invoices: {
  status: InvoiceStatus;
  total: { toString(): string };
  payments: { status: string; amount: { toString(): string } | string | number }[];
}[]) {
  return outstandingCents(invoices.map((invoice) => ({
    status: invoice.status,
    totalCents: moneyToCents(invoice.total.toString()),
    paidCents: paidCentsFromPayments(invoice.payments),
  })));
}
