import { NextResponse } from "next/server";
import { simplePdf } from "@/lib/documents/simple-pdf";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents, paidCentsFromPayments } from "@/lib/permissions";
import { clientMayReadInvoice } from "@/server/policies/access";
import { formatMoney } from "@/lib/utilities/format";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["CLIENT"]);
  const { id } = await context.params;
  const invoice = await db.invoice.findFirst({
    where: { id, organizationId: user.organizationId },
    include: { organization: true, lines: true, creditNotes: true, payments: true },
  });
  if (!invoice || !clientMayReadInvoice(invoice.status)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const credit = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
  const balance = Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - credit);
  const lines = [
    `GUUDLE invoice ${invoice.number}`,
    invoice.organization.name,
    `Status ${invoice.status}`,
    `Total ${formatMoney(moneyToCents(invoice.total.toString()))}`,
    `Balance ${formatMoney(balance)}`,
    ...invoice.lines.map((line) => `${line.description} x ${line.quantity}`),
    ...invoice.creditNotes.map((note) => `Credit ${note.number} ${formatMoney(moneyToCents(note.amount.toString()))}`),
  ];
  return new NextResponse(simplePdf(lines), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.number}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
