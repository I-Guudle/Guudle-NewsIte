"use server";

import { redirect } from "next/navigation";
import { clientIp, requireUser } from "@/lib/auth";
import { hitLimit } from "@/lib/security/rate-limit";
import { field, firstError } from "@/lib/validation";
import { safeMessage } from "@/lib/utilities/format";
import {
  addCommercialComponent,
  addScheduleItem,
  advanceOpportunity,
  linkOpportunity,
  approveOpportunity,
  closeContract,
  invoiceScheduleItem,
  quoteOpportunity,
  advanceTermination,
  approveTermination,
  cancelPendingTermination,
  completeTermination,
  initiateTermination,
  openAccountReview,
  recordDataExport,
  applyRetention,
  reinstateOrganization,
  cancelScheduledSuspension,
  restoreSubscription,
  revokeOrganizationSessions,
  scheduleServiceSuspension,
  runPaymentReminders,
  saveBillingPolicy,
  savePlan,
  startDelivery,
  submitOpportunity,
  suspendServiceForInvoice,
  syncSchedulePayments,
} from "@/server/services/commercial";
import { z } from "zod";

function fail(path: string, error: unknown): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(safeMessage(error))}`);
}

const requestSchema = z.object({
  title: z.string().trim().min(3).max(180),
  companyName: z.string().trim().min(2).max(160),
  contactName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  industry: z.string().trim().max(120).optional().or(z.literal("")),
  category: z.string().trim().max(120).optional().or(z.literal("")),
  summary: z.string().trim().min(10).max(5000),
  requirements: z.string().trim().max(8000).optional().or(z.literal("")),
  timeline: z.string().trim().max(180).optional().or(z.literal("")),
  budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
});

async function intake(kind: "CUSTOM_PROJECT" | "CUSTOM_SAAS", path: string, formData: FormData, organizationId?: string) {
  const ip = await clientIp();
  if (hitLimit(`opportunity:${ip}`, 6, 60 * 60 * 1000)) fail(path, new Error("Too many submissions. Try again later"));
  const parsed = requestSchema.safeParse({
    title: field(formData, "title"),
    companyName: field(formData, "companyName"),
    contactName: field(formData, "contactName"),
    email: field(formData, "email"),
    phone: field(formData, "phone"),
    industry: field(formData, "industry"),
    category: field(formData, "category"),
    summary: field(formData, "summary"),
    requirements: field(formData, "requirements"),
    timeline: field(formData, "timeline"),
    budgetRange: field(formData, "budgetRange"),
  });
  if (!parsed.success) fail(path, new Error(firstError(parsed.error)));
  try {
    await submitOpportunity({ ...parsed.data, kind, organizationId, phone: parsed.data.phone || undefined, industry: parsed.data.industry || undefined, category: parsed.data.category || undefined, requirements: parsed.data.requirements || undefined, timeline: parsed.data.timeline || undefined, budgetRange: parsed.data.budgetRange || undefined });
  } catch (error) {
    fail(path, error);
  }
  redirect(`${path}?notice=${encodeURIComponent("Request received. It is waiting for review and does not start delivery.")}`);
}

export async function submitProjectRequest(formData: FormData) {
  await intake("CUSTOM_PROJECT", "/request-a-project", formData);
}

export async function submitSaasRequest(formData: FormData) {
  await intake("CUSTOM_SAAS", "/request-a-custom-saas", formData);
}

export async function submitPortalRequest(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const kind = field(formData, "kind") === "CUSTOM_SAAS" ? "CUSTOM_SAAS" : "CUSTOM_PROJECT";
  await intake(kind, "/portal/requests", formData, user.organizationId);
}

export async function linkOpportunityAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await linkOpportunity(user, id, field(formData, "organizationId"));
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Client%20workspace%20linked`);
}

export async function opportunityStatusAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await advanceOpportunity(user, id, field(formData, "status"));
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Status%20updated`);
}

export async function internalApproveAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await approveOpportunity(user, id, "internal");
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Internal%20approval%20recorded`);
}

export async function clientApproveAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const id = field(formData, "id");
  try {
    await approveOpportunity(user, id, "client");
  } catch (error) {
    fail("/portal/requests", error);
  }
  redirect("/portal/requests?notice=Approval%20recorded");
}

export async function quoteAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await quoteOpportunity(user, id, {
      proposedPrice: field(formData, "proposedPrice") || undefined,
      taxPercent: field(formData, "taxPercent") ? Number(field(formData, "taxPercent")) : undefined,
      discount: field(formData, "discount") || undefined,
      deposit: field(formData, "deposit") || undefined,
      recurringFee: field(formData, "recurringFee") || undefined,
      hostingFee: field(formData, "hostingFee") || undefined,
      validUntil: field(formData, "validUntil") || undefined,
    });
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Quotation%20saved`);
}

export async function componentAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await addCommercialComponent(user, id, {
      kind: field(formData, "kind"),
      description: field(formData, "description"),
      amount: field(formData, "amount"),
      billingInterval: field(formData, "billingInterval") === "ANNUAL" ? "ANNUAL" : field(formData, "billingInterval") === "MONTHLY" ? "MONTHLY" : "",
    });
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Component%20added`);
}

export async function scheduleAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await addScheduleItem(user, id, { kind: field(formData, "kind"), label: field(formData, "label"), amount: field(formData, "amount"), dueOn: field(formData, "dueOn") || undefined });
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Schedule%20line%20added`);
}

export async function deliveryAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await startDelivery(user, id);
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Project%20record%20created`);
}

export async function scheduleInvoiceAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const id = field(formData, "id");
  try {
    await invoiceScheduleItem(user, field(formData, "scheduleId"));
  } catch (error) {
    fail(`/admin/opportunities/${id}`, error);
  }
  redirect(`/admin/opportunities/${id}?notice=Invoice%20issued`);
}

export async function reminderAction() {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  let notice = "";
  try {
    const result = await runPaymentReminders(user);
    notice = result.emailed ? `${result.created} reminders recorded and email is configured.` : `${result.created} reminders recorded. SMTP is not configured, so no email was sent.`;
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect(`/admin/finance?notice=${encodeURIComponent(notice)}`);
}

export async function syncScheduleAction() {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    await syncSchedulePayments(user);
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect("/admin/finance?notice=Schedule%20lines%20checked%20against%20paid%20invoices");
}

export async function suspendAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    await suspendServiceForInvoice(user, field(formData, "invoiceId"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect("/admin/finance?notice=Subscription%20suspended.%20Billing%20and%20support%20stay%20open.");
}

export async function scheduleSuspensionAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    await scheduleServiceSuspension(user, field(formData, "invoiceId"), field(formData, "reason"), field(formData, "effectiveOn"));
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect("/admin/finance?notice=Suspension%20scheduled.%20Access%20continues%20until%20that%20date.");
}

export async function cancelScheduledSuspensionAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    await cancelScheduledSuspension(user, field(formData, "suspensionId"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/super-admin", error);
  }
  redirect("/admin/super-admin?notice=Scheduled%20suspension%20cancelled");
}

export async function revokeSessionsAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await revokeOrganizationSessions(user, field(formData, "organizationId"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/super-admin", error);
  }
  redirect("/admin/super-admin?notice=Active%20sessions%20revoked");
}

export async function reactivateAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    await restoreSubscription(user, field(formData, "subscriptionId"));
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect("/admin/finance?notice=Subscription%20access%20restored");
}

export async function terminateAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await initiateTermination(user, field(formData, "organizationId"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/super-admin", error);
  }
  redirect("/admin/super-admin/terminations?notice=Termination%20requested");
}

export async function advanceTerminationAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const requestId = field(formData, "requestId");
  try {
    await advanceTermination(user, requestId, {
      contractsReviewed: formData.get("contractsReviewed") === "on",
      invoicesReviewed: formData.get("invoicesReviewed") === "on",
      projectsReviewed: formData.get("projectsReviewed") === "on",
      deliverablesReviewed: formData.get("deliverablesReviewed") === "on",
      subscriptionsReviewed: formData.get("subscriptionsReviewed") === "on",
      retentionReviewed: formData.get("retentionReviewed") === "on",
      dependenciesReviewed: formData.get("dependenciesReviewed") === "on",
      effectiveOn: field(formData, "effectiveOn") || undefined,
    });
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Termination%20moved%20to%20the%20next%20stage");
}

export async function approveTerminationAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await approveTermination(user, field(formData, "requestId"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Termination%20approved");
}

export async function dataExportAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const status = field(formData, "status") === "WAIVED" ? "WAIVED" : "DELIVERED";
  try {
    await recordDataExport(user, field(formData, "requestId"), status, field(formData, "note"));
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Data%20export%20recorded");
}

export async function retentionAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await applyRetention(user, field(formData, "requestId"));
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Retention%20recorded.%20Customer%20records%20were%20not%20deleted.");
}

export async function reinstateAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await reinstateOrganization(user, field(formData, "requestId"), field(formData, "confirmationName"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Organization%20reinstated");
}

export async function completeTerminationAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await completeTermination(user, field(formData, "requestId"), field(formData, "confirmationName"));
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Termination%20completed.%20Financial%20records%20were%20retained.");
}

export async function cancelTerminationAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await cancelPendingTermination(user, field(formData, "requestId"), field(formData, "reason"));
  } catch (error) {
    fail("/admin/super-admin/terminations", error);
  }
  redirect("/admin/super-admin/terminations?notice=Pending%20termination%20cancelled");
}

export async function billingReviewAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const kind = field(formData, "kind");
  if (kind !== "DISPUTE" && kind !== "ARRANGEMENT" && kind !== "EXEMPTION") fail("/admin/finance", new Error("Choose a review type"));
  try {
    await openAccountReview(user, { organizationId: field(formData, "organizationId"), invoiceId: field(formData, "invoiceId"), kind, reason: field(formData, "reason") });
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect("/admin/finance?notice=Billing%20review%20opened");
}

export async function billingPolicyAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const purposes = formData.getAll("eligiblePurposes").map(String).filter(Boolean);
  try {
    await saveBillingPolicy(user, {
      reminderDaysBefore: Number(field(formData, "reminderDaysBefore")),
      graceDays: Number(field(formData, "graceDays")),
      warningDays: Number(field(formData, "warningDays")),
      terminationNoticeDays: Number(field(formData, "terminationNoticeDays")),
      suspendScope: field(formData, "suspendScope") || "SUBSCRIPTION",
      eligiblePurposes: purposes.length ? purposes : ["SUBSCRIPTION"],
      requireWarning: formData.get("requireWarning") === "on",
    });
  } catch (error) {
    fail("/admin/super-admin", error);
  }
  redirect("/admin/super-admin?notice=Billing%20policy%20saved");
}

export async function closeContractAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  try {
    await closeContract(user, field(formData, "contractId"));
  } catch (error) {
    fail("/admin/finance", error);
  }
  redirect("/admin/finance?notice=Contract%20closed");
}

export async function savePlanAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN", "STAFF"]);
  const visibility = field(formData, "visibility");
  try {
    await savePlan(user, {
      id: field(formData, "id") || undefined,
      name: field(formData, "name"),
      slug: field(formData, "slug"),
      description: field(formData, "description"),
      productName: field(formData, "productName"),
      priceMonthly: field(formData, "priceMonthly"),
      priceAnnual: field(formData, "priceAnnual"),
      currency: field(formData, "currency") || "usd",
      features: field(formData, "features"),
      seatLimit: field(formData, "seatLimit"),
      storageMb: field(formData, "storageMb"),
      supportLevel: field(formData, "supportLevel"),
      setupFee: field(formData, "setupFee"),
      usageNotes: field(formData, "usageNotes"),
      trialDays: field(formData, "trialDays"),
      graceDays: field(formData, "graceDays"),
      taxPercent: field(formData, "taxPercent"),
      cancellationPolicy: field(formData, "cancellationPolicy"),
      stripeProductId: field(formData, "stripeProductId"),
      stripePriceId: field(formData, "stripePriceId"),
      stripeAnnualPriceId: field(formData, "stripeAnnualPriceId"),
      visibility: visibility === "DRAFT" || visibility === "ARCHIVED" ? visibility : "PUBLISHED",
      ...(formData.has("entitlements") ? { entitlements: field(formData, "entitlements") } : {}),
    });
  } catch (error) {
    fail("/admin/plans", error);
  }
  redirect("/admin/plans?notice=Plan%20saved.%20Existing%20subscription%20amounts%20were%20not%20changed.");
}
