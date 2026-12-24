import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { moneyToCents } from "@/lib/permissions";
import { formatMoney } from "@/lib/utilities/format";

function simplePdf(lines: string[]) {
  const commands = ["BT", "/F1 11 Tf", "50 780 Td"];
  for (const line of lines.slice(0, 40)) {
    const safe = line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").slice(0, 110);
    commands.push(`(${safe}) Tj`, "0 -16 Td");
  }
  commands.push("ET");
  const content = commands.join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${Buffer.byteLength(content)} >> stream\n${content}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];
  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(body.length);
    body += `${object}\n`;
  }
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index < offsets.length; index += 1) body += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return body;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const { id } = await context.params;
  const invoice = await db.invoice.findUnique({ where: { id }, include: { organization: true, lines: true, creditNotes: true } });
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const lines = [
    `GUUDLE invoice ${invoice.number}`,
    invoice.organization.name,
    `Status ${invoice.status}`,
    `Subtotal ${formatMoney(moneyToCents(invoice.subtotal.toString()))}`,
    `Tax ${formatMoney(moneyToCents(invoice.tax.toString()))}`,
    `Total ${formatMoney(moneyToCents(invoice.total.toString()))}`,
    ...invoice.lines.map((line) => `${line.description} x ${line.quantity}`),
    ...invoice.creditNotes.map((note) => `Credit ${note.number} ${formatMoney(moneyToCents(note.amount.toString()))}`),
  ];
  return new NextResponse(simplePdf(lines), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.number}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
