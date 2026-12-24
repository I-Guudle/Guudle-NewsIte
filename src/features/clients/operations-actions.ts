"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { safeMessage } from "@/lib/utilities/format";
import { field } from "@/lib/validation";
import {
  addClientContact,
  addProjectNote,
  assignAccountManager,
  createDocumentGrant,
  issueCreditNote,
  reviewTimesheet,
  savePlatformSettings,
  setOrganizationStatus,
  setProjectStatus,
} from "@/server/services/operations";

function fail(path: string, error: unknown): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(safeMessage(error))}`);
}

export async function organizationStatusAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const organizationId = field(formData, "organizationId");
  const status = field(formData, "status");
  const back = field(formData, "back") || "/admin/clients";
  if (status !== "ACTIVE" && status !== "SUSPENDED" && status !== "TRIAL") fail(back, new Error("Choose a valid account status"));
  try {
    await setOrganizationStatus(user, organizationId, status);
  } catch (error) {
    fail(back, error);
  }
  redirect(`${back}?notice=Workspace%20status%20updated`);
}

export async function contactAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const clientId = field(formData, "clientId");
  const back = `/admin/clients/${clientId}`;
  try {
    await addClientContact(user, clientId, {
      name: field(formData, "name"),
      email: field(formData, "email"),
      phone: field(formData, "phone"),
      role: field(formData, "role"),
    });
  } catch (error) {
    fail(back, error);
  }
  redirect(`${back}?notice=Contact%20added`);
}

export async function managerAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const clientId = field(formData, "clientId");
  const back = `/admin/clients/${clientId}`;
  try {
    await assignAccountManager(user, clientId, field(formData, "userId"));
  } catch (error) {
    fail(back, error);
  }
  redirect(`${back}?notice=Account%20manager%20assigned`);
}

export async function projectOpsAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const projectId = field(formData, "projectId");
  const back = `/admin/projects/${projectId}`;
  const kind = field(formData, "kind");
  const statuses = ["DRAFT", "PLANNING", "ACTIVE", "ON_HOLD", "IN_REVIEW", "COMPLETED", "CANCELLED", "ARCHIVED"] as const;
  try {
    if (kind === "status") {
      const status = field(formData, "status");
      if (!statuses.includes(status as (typeof statuses)[number])) throw new Error("Choose a project status");
      await setProjectStatus(user, projectId, status as (typeof statuses)[number]);
    } else if (kind === "milestone" || kind === "risk" || kind === "change" || kind === "member") {
      await addProjectNote(user, kind, projectId, {
        title: field(formData, "title"),
        detail: field(formData, "detail"),
        userId: field(formData, "userId"),
        dueDate: field(formData, "dueDate"),
      });
    } else {
      throw new Error("Unknown project action");
    }
  } catch (error) {
    fail(back, error);
  }
  redirect(`${back}?notice=Project%20record%20saved`);
}

export async function timesheetAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const projectId = field(formData, "projectId");
  const decision = field(formData, "decision");
  if (decision !== "APPROVED" && decision !== "REJECTED") fail(`/admin/projects/${projectId}`, new Error("Choose approve or reject"));
  try {
    await reviewTimesheet(user, field(formData, "entryId"), decision);
  } catch (error) {
    fail(`/admin/projects/${projectId}`, error);
  }
  redirect(`/admin/projects/${projectId}?notice=Timesheet%20updated`);
}

export async function creditNoteAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const invoiceId = field(formData, "invoiceId");
  try {
    await issueCreditNote(user, invoiceId, field(formData, "amount"), field(formData, "reason"));
  } catch (error) {
    fail(`/admin/invoices/${invoiceId}`, error);
  }
  redirect(`/admin/invoices/${invoiceId}?notice=Credit%20note%20recorded`);
}

export async function documentGrantAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const documentId = field(formData, "documentId");
  let token = "";
  try {
    token = await createDocumentGrant(user, documentId);
  } catch (error) {
    fail("/admin/documents", error);
  }
  redirect(`/admin/documents?notice=${encodeURIComponent(`15-minute link: /api/documents/grant/${token}`)}`);
}

export async function platformSettingsAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await savePlatformSettings(user, {
      retentionDays: Number(field(formData, "retentionDays")),
      renewalReminderDays: Number(field(formData, "renewalReminderDays")),
      notifyOnAssignment: field(formData, "notifyOnAssignment") === "yes",
    });
  } catch (error) {
    fail("/admin/settings", error);
  }
  redirect("/admin/settings?notice=Settings%20saved");
}
