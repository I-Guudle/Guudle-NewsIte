"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { safeMessage } from "@/lib/utilities/format";
import { openBillingPortal, startInvoiceCheckout, startSubscriptionCheckout } from "@/server/services/billing";
import { addComment, createTicket, saveDocument, setTicketStatus } from "@/server/services/support";
import { commentSchema, field, firstError, ticketSchema } from "@/lib/validation";

function fail(path: string, error: unknown): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(safeMessage(error))}`);
}

export async function portalTicketAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const parsed = ticketSchema.safeParse({
    subject: field(formData, "subject"),
    body: field(formData, "body"),
    priority: field(formData, "priority") || "MEDIUM",
  });
  if (!parsed.success) redirect(`/portal/support?error=${encodeURIComponent(firstError(parsed.error))}`);
  let ticketId = "";
  try {
    const ticket = await createTicket(user, parsed.data);
    ticketId = ticket.id;
  } catch (error) {
    fail("/portal/support", error);
  }
  redirect(`/portal/support/${ticketId}?notice=Request%20sent`);
}

export async function portalCommentAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const parsed = commentSchema.safeParse({ ticketId: field(formData, "ticketId"), body: field(formData, "body") });
  if (!parsed.success) fail(`/portal/support/${field(formData, "ticketId")}`, new Error(firstError(parsed.error)));
  try {
    await addComment(user, parsed.data.ticketId, parsed.data.body);
  } catch (error) {
    fail(`/portal/support/${parsed.data.ticketId}`, error);
  }
  redirect(`/portal/support/${parsed.data.ticketId}?notice=Comment%20added`);
}

export async function portalCloseTicketAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const ticketId = field(formData, "ticketId");
  try {
    await setTicketStatus(user, ticketId, "CLOSED");
  } catch (error) {
    fail(`/portal/support/${ticketId}`, error);
  }
  redirect(`/portal/support/${ticketId}?notice=Ticket%20closed`);
}

export async function portalUploadAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const file = formData.get("file");
  if (!(file instanceof File)) fail("/portal/documents", new Error("Choose a file"));
  try {
    await saveDocument(user, user.organizationId, file);
  } catch (error) {
    fail("/portal/documents", error);
  }
  redirect("/portal/documents?notice=Document%20uploaded");
}

export async function payInvoiceAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const invoiceId = field(formData, "invoiceId");
  let url = "";
  try {
    url = await startInvoiceCheckout(user, invoiceId);
  } catch (error) {
    fail(`/portal/invoices/${invoiceId}`, error);
  }
  redirect(url);
}

export async function subscribeAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  let url = "";
  try {
    const interval = field(formData, "interval") === "ANNUAL" ? "ANNUAL" : "MONTHLY";
    url = await startSubscriptionCheckout(user, field(formData, "planId"), interval);
  } catch (error) {
    fail("/portal/subscriptions", error);
  }
  redirect(url);
}

export async function billingPortalAction() {
  const user = await requireUser(["CLIENT"]);
  let url = "";
  try {
    url = await openBillingPortal(user);
  } catch (error) {
    fail("/portal/subscriptions", error);
  }
  redirect(url);
}
