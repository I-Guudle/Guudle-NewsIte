"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { safeMessage } from "@/lib/utilities/format";
import { emailSchema, field, firstError, passwordSchema } from "@/lib/validation";
import {
  approveProposal,
  changeOwnPassword,
  commentOnTask,
  inviteTeammate,
  markNotificationRead,
  placeOrder,
  requestCancellation,
  reviewDeliverable,
  submitChangeRequest,
  updateAccountName,
  updateOrganizationSettings,
} from "@/server/services/portal";
import { z } from "zod";

function fail(path: string, error: unknown): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(safeMessage(error))}`);
}

const text = z.string().trim().min(2).max(2000);

export async function taskCommentAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const taskId = field(formData, "taskId");
  const projectId = field(formData, "projectId");
  const parsed = text.safeParse(field(formData, "body"));
  if (!parsed.success) fail(`/portal/projects/${projectId}`, new Error("Write a comment"));
  try {
    await commentOnTask(user, taskId, parsed.data);
  } catch (error) {
    fail(`/portal/projects/${projectId}`, error);
  }
  redirect(`/portal/projects/${projectId}?notice=Comment%20added`);
}

export async function deliverableAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const projectId = field(formData, "projectId");
  const decision = field(formData, "decision") === "approve" ? "APPROVED" : "CHANGES_REQUESTED";
  try {
    await reviewDeliverable(user, field(formData, "deliverableId"), decision);
  } catch (error) {
    fail(`/portal/projects/${projectId}`, error);
  }
  redirect(`/portal/projects/${projectId}?notice=Review%20recorded`);
}

export async function changeRequestAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const projectId = field(formData, "projectId");
  const title = z.string().trim().min(3).max(180).safeParse(field(formData, "title"));
  const detail = text.safeParse(field(formData, "detail"));
  if (!title.success || !detail.success) fail(`/portal/projects/${projectId}`, new Error("Describe the change"));
  try {
    await submitChangeRequest(user, projectId, title.data, detail.data);
  } catch (error) {
    fail(`/portal/projects/${projectId}`, error);
  }
  redirect(`/portal/projects/${projectId}?notice=Change%20request%20sent`);
}

export async function approveProposalAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const contractId = field(formData, "contractId");
  try {
    await approveProposal(user, contractId);
  } catch (error) {
    fail("/portal/proposals", error);
  }
  redirect("/portal/proposals?notice=Approval%20recorded");
}

export async function cancelSubscriptionAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const subscriptionId = field(formData, "subscriptionId");
  try {
    await requestCancellation(user, subscriptionId);
  } catch (error) {
    fail("/portal/subscriptions", error);
  }
  redirect("/portal/subscriptions?notice=Cancellation%20request%20recorded");
}

export async function orderAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const quantity = Number(field(formData, "quantity") || "1");
  try {
    await placeOrder(user, field(formData, "productId"), quantity);
  } catch (error) {
    fail("/portal/orders", error);
  }
  redirect("/portal/orders?notice=Order%20requested");
}

export async function readNotificationAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  try {
    await markNotificationRead(user, field(formData, "notificationId"));
  } catch (error) {
    fail("/portal/notifications", error);
  }
  redirect("/portal/notifications?notice=Marked%20as%20read");
}

export async function inviteAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const parsed = z.object({
    name: z.string().trim().min(2).max(120),
    email: emailSchema,
    accessRole: z.enum(["CLIENT_ADMIN", "CLIENT_PROJECT_MEMBER", "CLIENT_FINANCE"]),
  }).safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    accessRole: field(formData, "accessRole"),
  });
  if (!parsed.success) fail("/portal/team", new Error(firstError(parsed.error)));
  let token = "";
  try {
    token = await inviteTeammate(user, parsed.data);
  } catch (error) {
    fail("/portal/team", error);
  }
  const link = `/accept-invite?token=${encodeURIComponent(token)}`;
  redirect(`/portal/team?notice=${encodeURIComponent(`Invitation ready. ${process.env.SMTP_HOST ? "Email delivery is configured." : `SMTP is not set. Development link: ${link}`}`)}`);
}

export async function accountAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const parsed = z.string().trim().min(2).max(120).safeParse(field(formData, "name"));
  if (!parsed.success) fail("/portal/account", new Error("Enter your name"));
  try {
    await updateAccountName(user, parsed.data);
  } catch (error) {
    fail("/portal/account", error);
  }
  redirect("/portal/account?notice=Account%20updated");
}

export async function organizationSettingsAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  try {
    await updateOrganizationSettings(user, { timezone: field(formData, "timezone"), currency: field(formData, "currency") });
  } catch (error) {
    fail("/portal/settings", error);
  }
  redirect("/portal/settings?notice=Workspace%20settings%20saved");
}

export async function passwordAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const parsed = z.object({ current: z.string().min(1).max(200), next: passwordSchema }).safeParse({
    current: field(formData, "current"),
    next: field(formData, "next"),
  });
  if (!parsed.success) fail("/portal/security", new Error(firstError(parsed.error)));
  try {
    await changeOwnPassword(user, parsed.data.current, parsed.data.next);
  } catch (error) {
    fail("/portal/security", error);
  }
  redirect("/portal/security?notice=Password%20updated");
}
