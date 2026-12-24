import { NextResponse } from "next/server";
import { operationsReport } from "@/features/reporting/operations";
import { requireUser } from "@/lib/auth";
import { assertCan } from "@/lib/permissions";
import { formatDate, formatMoney } from "@/lib/utilities/format";

export async function GET(request: Request) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    assertCan(user, "finance:view");
  } catch {
    return NextResponse.json({ error: "You do not have permission to do that" }, { status: 403 });
  }
  const url = new URL(request.url);
  const from = url.searchParams.get("from") || undefined;
  const to = url.searchParams.get("to") || undefined;
  let report: Awaited<ReturnType<typeof operationsReport>>;
  try {
    report = await operationsReport(from, to);
  } catch (error) {
    const message = error instanceof Error && error.message.length < 180 ? error.message : "The report could not be calculated";
    return NextResponse.json({ error: message }, { status: 400 });
  }
  const rows = [
    ["metric", "value"],
    ["period_start", formatDate(report.start)],
    ["period_end", formatDate(report.end)],
    ["payments_received", formatMoney(report.received)],
    ["outstanding", formatMoney(report.outstanding)],
    ["billable_hours", report.billableHours],
    ["non_billable_hours", report.nonBillableHours],
    ["approved_hours", report.approvedHours],
    ["tasks_completed_in_period", String(report.completedTasks)],
    ["tasks_open", String(report.openTasks)],
    ["tasks_overdue", String(report.overdueTasks)],
    ["aging_current", formatMoney(report.aging.current)],
    ["aging_1_30", formatMoney(report.aging.d1)],
    ["aging_31_60", formatMoney(report.aging.d31)],
    ["aging_61_90", formatMoney(report.aging.d61)],
    ["aging_over_90", formatMoney(report.aging.d91)],
    ["subscriptions_started", String(report.subscriptionsStarted)],
    ["subscriptions_active_or_trialing", String(report.activeSubscriptions)],
    ["support_opened", String(report.tickets)],
    ["support_unanswered", String(report.unanswered)],
    ...report.projects.map((row) => [`projects_${row.status}`, String(row._count)]),
    ...report.clients.map((row) => [`client_${row.name}`, formatMoney(row.cents)]),
    ...report.sales.map((row) => [`service_${row.name}`, String(row.count)]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, "\"\"")}"`).join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"guudle-report.csv\"",
      "Cache-Control": "private, no-store",
    },
  });
}
