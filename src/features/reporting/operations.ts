import { db } from "@/lib/db";
import { isCollectible, moneyToCents, paidCentsFromPayments, periodBounds, type InvoiceStatus } from "@/lib/permissions";

function hours(minutes: number) {
  const whole = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${whole}h` : `${whole}h ${rest}m`;
}

export async function operationsReport(from?: string, to?: string) {
  const { start, end } = periodBounds(from, to);
  const horizon = new Date(end.getTime() + 30 * 24 * 60 * 60 * 1000);
  const [projects, tasks, timeEntries, invoices, payments, subscriptions, engagements, tickets, staff] = await Promise.all([
    db.project.groupBy({ by: ["status"], where: { createdAt: { lte: end } }, _count: true }),
    db.task.findMany({
      where: { createdAt: { lte: end } },
      select: { status: true, dueDate: true, updatedAt: true, assigneeId: true, assignee: { select: { name: true } } },
    }),
    db.timeEntry.findMany({
      where: { workDate: { gte: start, lte: end }, approvalStatus: { not: "REJECTED" } },
      select: { minutes: true, billable: true, approvalStatus: true, userId: true, user: { select: { name: true } }, project: { select: { organizationId: true, organization: { select: { id: true, name: true } } } } },
    }),
    db.invoice.findMany({
      where: { createdAt: { lte: end } },
      include: { payments: true, creditNotes: true, organization: { select: { id: true, name: true } } },
    }),
    db.payment.findMany({
      where: { status: "SUCCEEDED", createdAt: { gte: start, lte: end } },
      include: { organization: { select: { id: true, name: true } } },
    }),
    db.subscription.findMany({
      where: { createdAt: { lte: end } },
      include: { organization: { select: { name: true } }, plan: true },
    }),
    db.serviceEngagement.findMany({
      where: { startedOn: { gte: start, lte: end } },
      include: { serviceOffering: { select: { name: true, category: true } }, organization: { select: { name: true } } },
    }),
    db.supportTicket.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { comments: { where: { internal: false }, orderBy: { createdAt: "asc" }, take: 1 } },
    }),
    db.user.findMany({
      where: { role: { in: ["SUPER_ADMIN", "ADMIN", "STAFF"] } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const balanceOf = (invoice: (typeof invoices)[number]) => {
    const credit = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
    return Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - credit);
  };
  const openInvoices = invoices.filter((invoice) => isCollectible(invoice.status as InvoiceStatus));
  const aging = { current: 0, d1: 0, d31: 0, d61: 0, d91: 0 };
  for (const invoice of openInvoices) {
    const balance = balanceOf(invoice);
    if (!invoice.dueDate || invoice.dueDate >= end) aging.current += balance;
    else {
      const days = Math.floor((end.getTime() - invoice.dueDate.getTime()) / (24 * 60 * 60 * 1000));
      if (days <= 30) aging.d1 += balance;
      else if (days <= 60) aging.d31 += balance;
      else if (days <= 90) aging.d61 += balance;
      else aging.d91 += balance;
    }
  }

  const received = payments.reduce((sum, payment) => sum + moneyToCents(payment.amount.toString()), 0);
  const revenueByClient = new Map<string, { name: string; cents: number; billableMinutes: number }>();
  for (const payment of payments) {
    const row = revenueByClient.get(payment.organization.id) ?? { name: payment.organization.name, cents: 0, billableMinutes: 0 };
    row.cents += moneyToCents(payment.amount.toString());
    revenueByClient.set(payment.organization.id, row);
  }
  let billableMinutes = 0;
  let nonBillableMinutes = 0;
  const approvedMinutes = timeEntries.filter((entry) => entry.approvalStatus === "APPROVED").reduce((sum, entry) => sum + entry.minutes, 0);
  for (const entry of timeEntries) {
    if (entry.billable) billableMinutes += entry.minutes;
    else nonBillableMinutes += entry.minutes;
    if (entry.billable && entry.approvalStatus === "APPROVED") {
      const org = entry.project.organization;
      const row = revenueByClient.get(org.id) ?? { name: org.name, cents: 0, billableMinutes: 0 };
      row.billableMinutes += entry.minutes;
      revenueByClient.set(org.id, row);
    }
  }

  const openTasks = tasks.filter((task) => task.status !== "DONE");
  const workload = staff.map((person) => {
    const assigned = openTasks.filter((task) => task.assigneeId === person.id);
    const minutes = timeEntries.filter((entry) => entry.userId === person.id).reduce((sum, entry) => sum + entry.minutes, 0);
    return { name: person.name, openTasks: assigned.length, overdue: assigned.filter((task) => task.dueDate && task.dueDate < end).length, hours: hours(minutes) };
  });

  const started = subscriptions.filter((item) => item.createdAt >= start && item.createdAt <= end);
  const activeNow = subscriptions.filter((item) => item.status === "ACTIVE" || item.status === "TRIALING");
  const renewals = activeNow.filter((item) => item.currentPeriodEnd && item.currentPeriodEnd > end && item.currentPeriodEnd <= horizon);

  const replies = tickets.flatMap((ticket) => {
    const first = ticket.comments[0];
    if (!first) return [];
    return [first.createdAt.getTime() - ticket.createdAt.getTime()];
  });
  const averageReplyMs = replies.length ? Math.round(replies.reduce((sum, value) => sum + value, 0) / replies.length) : null;

  const sales = new Map<string, number>();
  for (const engagement of engagements) {
    const key = engagement.serviceOffering.category ? `${engagement.serviceOffering.category} · ${engagement.serviceOffering.name}` : engagement.serviceOffering.name;
    sales.set(key, (sales.get(key) ?? 0) + 1);
  }

  return {
    start,
    end,
    projects,
    completedTasks: tasks.filter((task) => task.status === "DONE" && task.updatedAt >= start && task.updatedAt <= end).length,
    openTasks: openTasks.length,
    overdueTasks: openTasks.filter((task) => task.dueDate && task.dueDate < end).length,
    workload,
    billableHours: hours(billableMinutes),
    nonBillableHours: hours(nonBillableMinutes),
    approvedHours: hours(approvedMinutes),
    clients: [...revenueByClient.values()].sort((a, b) => b.cents - a.cents),
    received,
    outstanding: openInvoices.reduce((sum, invoice) => sum + balanceOf(invoice), 0),
    aging,
    subscriptionsStarted: started.length,
    activeSubscriptions: activeNow.length,
    renewals: renewals.map((item) => ({ id: item.id, client: item.organization.name, plan: item.plan.name, when: item.currentPeriodEnd })),
    sales: [...sales.entries()].map(([name, count]) => ({ name, count })),
    tickets: tickets.length,
    unanswered: tickets.filter((ticket) => ticket.comments.length === 0).length,
    averageReplyMs,
  };
}
