"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { safeMessage } from "@/lib/utilities/format";
import { createClientAccount, createStaffInvitation } from "@/server/services/accounts";
import { changePlan, createInvoice, recordManualPayment, refundInvoice, setInvoiceStatus } from "@/server/services/billing";
import { addTime, createContract, createProduct, createProject, createService, createTask, updateTaskStatus } from "@/server/services/delivery";
import { addComment, createTicket, saveDocument, setTicketStatus } from "@/server/services/support";
import {
  catalogServiceSchema,
  commentSchema,
  contractSchema,
  field,
  firstError,
  planChangeSchema,
  productSchema,
  projectSchema,
  registerSchema,
  taskSchema,
  teamSchema,
  ticketSchema,
  timeSchema,
} from "@/lib/validation";
import { z } from "zod";

function fail(path: string, error: unknown): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(safeMessage(error))}`);
}

function invoiceLines(formData: FormData) {
  const lines: { description: string; quantity: number; unitAmount: string }[] = [];
  for (let index = 0; index < 5; index += 1) {
    const description = field(formData, `description${index}`);
    const quantity = field(formData, `quantity${index}`);
    const unitAmount = field(formData, `unitAmount${index}`);
    if (!description && !unitAmount) continue;
    const parsed = z.object({
      description: z.string().trim().min(1).max(240),
      quantity: z.coerce.number().int().min(1).max(10000),
      unitAmount: z.string().regex(/^\d+(\.\d{1,2})?$/),
    }).safeParse({ description, quantity, unitAmount });
    if (!parsed.success) throw new Error(firstError(parsed.error));
    lines.push(parsed.data);
  }
  if (lines.length === 0) throw new Error("Add at least one invoice line");
  return lines;
}

export async function createClientAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const parsed = registerSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    password: field(formData, "password"),
    company: field(formData, "company"),
    phone: field(formData, "phone"),
  });
  if (!parsed.success) redirect(`/admin/clients?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await createClientAccount(user, parsed.data);
  } catch (error) {
    fail("/admin/clients", error);
  }
  redirect("/admin/clients?notice=Client%20workspace%20created");
}

export async function createProjectAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const parsed = projectSchema.safeParse({
    organizationId: field(formData, "organizationId"),
    name: field(formData, "name"),
    description: field(formData, "description"),
    budget: field(formData, "budget"),
    dueDate: field(formData, "dueDate"),
  });
  if (!parsed.success) redirect(`/admin/projects?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await createProject(user, parsed.data);
  } catch (error) {
    fail("/admin/projects", error);
  }
  redirect("/admin/projects?notice=Project%20created");
}

export async function createTaskAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const parsed = taskSchema.safeParse({
    projectId: field(formData, "projectId"),
    title: field(formData, "title"),
    assigneeId: field(formData, "assigneeId"),
    dueDate: field(formData, "dueDate"),
  });
  if (!parsed.success) fail(`/admin/projects/${field(formData, "projectId")}`, new Error(firstError(parsed.error)));
  try {
    await createTask(user, { ...parsed.data, assigneeId: parsed.data.assigneeId || undefined, dueDate: parsed.data.dueDate || undefined });
  } catch (error) {
    fail(`/admin/projects/${parsed.data.projectId}`, error);
  }
  redirect(`/admin/projects/${parsed.data.projectId}?notice=Task%20added`);
}

export async function updateTaskStatusAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const taskId = field(formData, "taskId");
  const projectId = field(formData, "projectId");
  const status = field(formData, "status");
  if (status !== "TODO" && status !== "IN_PROGRESS" && status !== "REVIEW" && status !== "DONE") {
    fail(`/admin/projects/${projectId}`, new Error("Choose a valid task status"));
  }
  try {
    await updateTaskStatus(user, taskId, status);
  } catch (error) {
    fail(`/admin/projects/${projectId}`, error);
  }
  redirect(`/admin/projects/${projectId}?notice=Task%20updated`);
}

export async function addTimeAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const parsed = timeSchema.safeParse({
    projectId: field(formData, "projectId"),
    minutes: field(formData, "minutes"),
    note: field(formData, "note"),
    billable: field(formData, "billable"),
  });
  if (!parsed.success) fail(`/admin/projects/${field(formData, "projectId")}`, new Error(firstError(parsed.error)));
  try {
    await addTime(user, { ...parsed.data, billable: parsed.data.billable === "yes", note: parsed.data.note || undefined });
  } catch (error) {
    fail(`/admin/projects/${parsed.data.projectId}`, error);
  }
  redirect(`/admin/projects/${parsed.data.projectId}?notice=Time%20recorded`);
}

export async function createInvoiceAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const tax = Number(field(formData, "taxPercent") || "0");
  if (!Number.isFinite(tax) || tax < 0 || tax > 25) fail("/admin/invoices", new Error("Tax must be between 0 and 25 percent"));
  let invoiceId = "";
  try {
    const invoice = await createInvoice(user, {
      organizationId: field(formData, "organizationId"),
      dueDate: field(formData, "dueDate"),
      notes: field(formData, "notes"),
      taxPercent: tax,
      lines: invoiceLines(formData),
    });
    invoiceId = invoice.id;
  } catch (error) {
    fail("/admin/invoices", error);
  }
  redirect(`/admin/invoices/${invoiceId}?notice=Draft%20invoice%20created`);
}

export async function invoiceStatusAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const invoiceId = field(formData, "invoiceId");
  const status = field(formData, "status");
  if (status !== "ISSUED" && status !== "OVERDUE" && status !== "VOID" && status !== "UNCOLLECTIBLE") {
    fail(`/admin/invoices/${invoiceId}`, new Error("That status cannot be set from this form"));
  }
  try {
    await setInvoiceStatus(user, invoiceId, status);
  } catch (error) {
    fail(`/admin/invoices/${invoiceId}`, error);
  }
  redirect(`/admin/invoices/${invoiceId}?notice=Invoice%20updated`);
}

export async function recordPaymentAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const invoiceId = field(formData, "invoiceId");
  try {
    await recordManualPayment(user, invoiceId, field(formData, "amount"), {
      method: field(formData, "method"),
      reference: field(formData, "reference"),
      receivedOn: field(formData, "receivedOn"),
    });
  } catch (error) {
    fail(`/admin/invoices/${invoiceId}`, error);
  }
  redirect(`/admin/invoices/${invoiceId}?notice=Payment%20recorded`);
}

export async function refundInvoiceAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const invoiceId = field(formData, "invoiceId");
  try {
    await refundInvoice(user, invoiceId, field(formData, "approverEmail"));
  } catch (error) {
    fail(`/admin/invoices/${invoiceId}`, error);
  }
  redirect(`/admin/invoices/${invoiceId}?notice=Refund%20recorded`);
}

export async function createContractAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const parsed = contractSchema.safeParse({
    organizationId: field(formData, "organizationId"),
    title: field(formData, "title"),
    value: field(formData, "value"),
    startsOn: field(formData, "startsOn"),
    endsOn: field(formData, "endsOn"),
  });
  if (!parsed.success) redirect(`/admin/contracts?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await createContract(user, parsed.data);
  } catch (error) {
    fail("/admin/contracts", error);
  }
  redirect("/admin/contracts?notice=Contract%20created");
}

export async function createTeamAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const parsed = teamSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    accessRole: field(formData, "accessRole"),
    title: field(formData, "title"),
    department: field(formData, "department"),
  });
  if (!parsed.success) redirect(`/admin/team?error=${encodeURIComponent(firstError(parsed.error))}`);
  let token = "";
  try {
    token = await createStaffInvitation(user, parsed.data);
  } catch (error) {
    fail("/admin/team", error);
  }
  const link = `/accept-invite?token=${encodeURIComponent(token)}`;
  redirect(`/admin/team?notice=${encodeURIComponent(`Invitation ready. ${process.env.SMTP_HOST ? "Email delivery is configured." : `SMTP is not set. Development link: ${link}`}`)}`);
}

export async function changePlanAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const parsed = planChangeSchema.safeParse({
    subscriptionId: field(formData, "subscriptionId"),
    planId: field(formData, "planId"),
    mode: field(formData, "mode") || "renewal",
  });
  if (!parsed.success) redirect(`/admin/subscriptions?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await changePlan(user, parsed.data.subscriptionId, parsed.data.planId, parsed.data.mode);
  } catch (error) {
    fail("/admin/subscriptions", error);
  }
  redirect("/admin/subscriptions?notice=Plan%20updated");
}

export async function createServiceAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const parsed = catalogServiceSchema.safeParse({
    name: field(formData, "name"),
    description: field(formData, "description"),
    monthlyPrice: field(formData, "monthlyPrice"),
  });
  if (!parsed.success) redirect(`/admin/services?error=${encodeURIComponent(firstError(parsed.error))}`);
  const pricingModel = field(formData, "pricingModel") === "ONE_TIME" ? "ONE_TIME" : "RECURRING";
  try {
    await createService(user, {
      ...parsed.data,
      monthlyPrice: parsed.data.monthlyPrice || undefined,
      code: field(formData, "code"),
      category: field(formData, "category"),
      pricingModel,
      setupFee: field(formData, "setupFee"),
      deliveryNotes: field(formData, "deliveryNotes"),
      contractTerms: field(formData, "contractTerms"),
    });
  } catch (error) {
    fail("/admin/services", error);
  }
  redirect("/admin/services?notice=Service%20added");
}

export async function createProductAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const parsed = productSchema.safeParse({
    name: field(formData, "name"),
    sku: field(formData, "sku"),
    description: field(formData, "description"),
    price: field(formData, "price"),
  });
  if (!parsed.success) redirect(`/admin/products?error=${encodeURIComponent(firstError(parsed.error))}`);
  try {
    await createProduct(user, parsed.data);
  } catch (error) {
    fail("/admin/products", error);
  }
  redirect("/admin/products?notice=Product%20added");
}

export async function createTicketAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const parsed = ticketSchema.safeParse({
    subject: field(formData, "subject"),
    body: field(formData, "body"),
    priority: field(formData, "priority") || "MEDIUM",
    organizationId: field(formData, "organizationId"),
  });
  if (!parsed.success) redirect(`/admin/support?error=${encodeURIComponent(firstError(parsed.error))}`);
  let ticketId = "";
  try {
    const ticket = await createTicket(user, { ...parsed.data, organizationId: parsed.data.organizationId || undefined });
    ticketId = ticket.id;
  } catch (error) {
    fail("/admin/support", error);
  }
  redirect(`/admin/support/${ticketId}?notice=Ticket%20opened`);
}

export async function commentAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const parsed = commentSchema.safeParse({ ticketId: field(formData, "ticketId"), body: field(formData, "body") });
  if (!parsed.success) fail(`/admin/support/${field(formData, "ticketId")}`, new Error(firstError(parsed.error)));
  try {
    await addComment(user, parsed.data.ticketId, parsed.data.body, field(formData, "internal") === "yes");
  } catch (error) {
    fail(`/admin/support/${parsed.data.ticketId}`, error);
  }
  redirect(`/admin/support/${parsed.data.ticketId}?notice=Comment%20added`);
}

export async function ticketStatusAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const ticketId = field(formData, "ticketId");
  const status = field(formData, "status");
  if (status !== "OPEN" && status !== "IN_PROGRESS" && status !== "WAITING" && status !== "RESOLVED" && status !== "CLOSED") {
    fail(`/admin/support/${ticketId}`, new Error("Choose a valid status"));
  }
  try {
    await setTicketStatus(user, ticketId, status);
  } catch (error) {
    fail(`/admin/support/${ticketId}`, error);
  }
  redirect(`/admin/support/${ticketId}?notice=Ticket%20updated`);
}

export async function uploadDocumentAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const file = formData.get("file");
  const organizationId = field(formData, "organizationId");
  if (!(file instanceof File)) fail("/admin/documents", new Error("Choose a file"));
  try {
    await saveDocument(user, organizationId, file);
  } catch (error) {
    fail("/admin/documents", error);
  }
  redirect("/admin/documents?notice=Document%20stored");
}
