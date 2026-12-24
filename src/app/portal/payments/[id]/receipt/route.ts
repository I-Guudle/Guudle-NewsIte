import { NextResponse } from "next/server";
import { simplePdf } from "@/lib/documents/simple-pdf";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["CLIENT"]);
  const { id } = await context.params;
  const payment = await db.payment.findFirst({
    where: { id, organizationId: user.organizationId, status: "SUCCEEDED" },
    include: { invoice: { include: { creditNotes: true } }, organization: true },
  });
  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const lines = [
    "GUUDLE payment receipt",
    payment.organization.name,
    `Amount ${formatMoney(moneyToCents(payment.amount.toString()))}`,
    `Date ${formatDate(payment.createdAt)}`,
    `Invoice ${payment.invoice?.number ?? "Unallocated"}`,
    ...(payment.invoice?.creditNotes ?? []).map((note) => `Related credit ${note.number} ${formatMoney(moneyToCents(note.amount.toString()))}`),
    "This receipt records a successful payment stored for this organization.",
  ];
  return new NextResponse(simplePdf(lines), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="receipt-${payment.id}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
