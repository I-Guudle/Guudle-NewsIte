import { NextResponse } from "next/server";
import { runPaymentReminders } from "@/server/services/commercial";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Reminder scheduling is not configured. Set CRON_SECRET or run reminders from Finance." }, { status: 503 });
  }
  if (request.headers.get("x-cron-secret") !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runPaymentReminders(null);
  return NextResponse.json({ ok: true, created: result.created, emailed: result.emailed });
}
