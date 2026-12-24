import { db } from "@/lib/db";
import { contractedMonthlyCents } from "@/lib/billing/commercial";
import { isCollectible, moneyToCents, paidCentsFromPayments, periodBounds, type InvoiceStatus } from "@/lib/permissions";

export async function executiveSnapshot(input: {
  from?: string;
  to?: string;
  organizationId?: string;
  projectId?: string;
  serviceId?: string;
  status?: string;
}) {
  const { start, end } = periodBounds(input.from, input.to);
  const organizationId = input.organizationId || undefined;
  const projectId = input.projectId || undefined;
  const serviceId = input.serviceId || undefined;
  const projectWhere = {
    ...(organizationId ? { organizationId } : {}),
    ...(projectId ? { id: projectId } : {}),
    ...(serviceId ? { serviceOfferingId: serviceId } : {}),
    ...(input.status ? { status: input.status as "DRAFT" | "PLANNING" | "ACTIVE" | "ON_HOLD" | "IN_REVIEW" | "COMPLETED" | "CANCELLED" | "ARCHIVED" } : {}),
    createdAt: { lte: end },
  };

  const [clients, projects, tasks, subscriptions, invoices, payments, tickets, audits, milestones] = await Promise.all([
    db.organization.count({ where: { type: "CLIENT", createdAt: { lte: end }, ...(organizationId ? { id: organizationId } : {}) } }),
    db.project.groupBy({ by: ["status"], where: projectWhere, _count: true }),
    db.task.findMany({
      where: { project: projectWhere, createdAt: { lte: end } },
      select: { status: true, dueDate: true, title: true, id: true, project: { select: { name: true } } },
    }),
    db.subscription.findMany({
      where: {
        createdAt: { lte: end },
        ...(organizationId ? { organizationId } : {}),
        status: { in: ["TRIALING", "ACTIVE", "PAST_DUE"] },
      },
      include: { plan: true, items: true },
    }),
    db.invoice.findMany({
      where: { createdAt: { lte: end }, ...(organizationId ? { organizationId } : {}) },
      include: { payments: true, creditNotes: true, organization: true },
    }),
    db.payment.findMany({
      where: { status: "SUCCEEDED", createdAt: { gte: start, lte: end }, ...(organizationId ? { organizationId } : {}) },
    }),
    db.supportTicket.findMany({
      where: { createdAt: { gte: start, lte: end }, ...(organizationId ? { organizationId } : {}) },
      include: { organization: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.auditLog.findMany({
      where: { createdAt: { gte: start, lte: end } },
      include: { actor: true },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    db.milestone.findMany({
      where: { completed: false, dueDate: { gte: end, lte: new Date(end.getTime() + 14 * 24 * 60 * 60 * 1000) }, project: projectWhere },
      include: { project: true },
      orderBy: { dueDate: "asc" },
      take: 8,
    }),
  ]);

  const activeSubscriptions = subscriptions.filter((item) => item.status === "ACTIVE" || item.status === "TRIALING");
  const mrrCents = activeSubscriptions.reduce((sum, item) => {
    const locked = item.items[0] ? moneyToCents(item.items[0].unitAmount.toString()) : null;
    return sum + contractedMonthlyCents({
      interval: item.billingInterval,
      lockedUnitCents: locked,
      monthlyCents: moneyToCents(item.plan.priceMonthly.toString()),
      annualCents: item.plan.priceAnnual ? moneyToCents(item.plan.priceAnnual.toString()) : null,
    });
  }, 0);
  const balanceOf = (invoice: (typeof invoices)[number]) => {
    const credit = invoice.creditNotes.reduce((sum, note) => sum + moneyToCents(note.amount.toString()), 0);
    return Math.max(0, moneyToCents(invoice.total.toString()) - paidCentsFromPayments(invoice.payments) - credit);
  };
  const openInvoices = invoices.filter((invoice) => isCollectible(invoice.status as InvoiceStatus));
  const outstanding = openInvoices.reduce((sum, invoice) => sum + balanceOf(invoice), 0);
  const overdue = openInvoices.filter((invoice) => invoice.dueDate && invoice.dueDate < end).reduce((sum, invoice) => sum + balanceOf(invoice), 0);
  const received = payments.reduce((sum, payment) => sum + moneyToCents(payment.amount.toString()), 0);
  const pendingTasks = tasks.filter((task) => task.status !== "DONE");
  const overdueTasks = pendingTasks.filter((task) => task.dueDate && task.dueDate < end);
  const upcomingTasks = pendingTasks.filter((task) => task.dueDate && task.dueDate >= end && task.dueDate.getTime() <= end.getTime() + 14 * 24 * 60 * 60 * 1000);

  return {
    start,
    end,
    clients,
    activeProjects: projects.find((row) => row.status === "ACTIVE")?._count ?? 0,
    delivery: projects,
    pendingTasks: pendingTasks.length,
    overdueTasks: overdueTasks.length,
    activeSubscriptions: activeSubscriptions.length,
    mrrCents,
    outstanding,
    received,
    overdue,
    upcoming: [
      ...upcomingTasks.map((task) => ({ id: task.id, label: task.title, when: task.dueDate, context: task.project.name })),
      ...milestones.map((item) => ({ id: item.id, label: item.title, when: item.dueDate, context: item.project.name })),
    ],
    activities: audits,
    tickets,
    openTickets: tickets.filter((ticket) => ticket.status === "OPEN" || ticket.status === "IN_PROGRESS" || ticket.status === "WAITING").length,
  };
}
