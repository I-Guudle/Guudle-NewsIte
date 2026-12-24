"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { safeMessage } from "@/lib/utilities/format";
import { field } from "@/lib/validation";
import { convertTrial, saveCatalogueSettings, setCatalogueStatus, startApplicationTrial } from "@/server/services/trials";

export async function startTrialAction(formData: FormData) {
  const slug = field(formData, "slug");
  const user = await requireUser(["CLIENT"]);
  let destination = "";
  try {
    destination = (await startApplicationTrial(user, slug)).destination;
  } catch (error) {
    redirect(`/trial/${slug}?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect(destination);
}

export async function convertTrialAction(formData: FormData) {
  const user = await requireUser(["CLIENT"]);
  const planSlug = field(formData, "planSlug");
  const interval = field(formData, "interval") === "ANNUAL" ? "ANNUAL" : "MONTHLY";
  let checkoutUrl = "";
  try {
    checkoutUrl = (await convertTrial(user, planSlug, interval)).checkoutUrl;
  } catch (error) {
    redirect(`/portal/upgrade?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect(checkoutUrl);
}

export async function catalogueSettingsAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const status = field(formData, "status");
  const demoAccess = field(formData, "demoAccess");
  if (status !== "DRAFT" && status !== "PUBLISHED" && status !== "ARCHIVED") {
    redirect("/admin/super-admin/applications?error=Choose%20a%20catalogue%20status");
  }
  if (demoAccess !== "PUBLIC" && demoAccess !== "SIGNED_IN" && demoAccess !== "DISABLED") {
    redirect("/admin/super-admin/applications?error=Choose%20a%20demo%20access%20mode");
  }
  try {
    await saveCatalogueSettings(user, {
      id: field(formData, "id"),
      features: field(formData, "features"),
      trialDays: Number(field(formData, "trialDays")),
      trialAvailable: formData.get("trialAvailable") === "on",
      demoAvailable: formData.get("demoAvailable") === "on",
      demoAccess,
      featured: formData.get("featured") === "on",
      maintenance: formData.get("maintenance") === "on",
      status,
    });
  } catch (error) {
    redirect(`/admin/super-admin/applications?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/admin/super-admin/applications?notice=Application%20catalogue%20updated");
}

export async function catalogueStatusAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  const status = field(formData, "status");
  if (status !== "DRAFT" && status !== "PUBLISHED" && status !== "ARCHIVED") {
    redirect("/admin/super-admin/applications?error=Choose%20a%20catalogue%20status");
  }
  try {
    await setCatalogueStatus(user, field(formData, "id"), status);
  } catch (error) {
    redirect(`/admin/super-admin/applications?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/admin/super-admin/applications?notice=Application%20catalogue%20updated");
}
