"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { field } from "@/lib/validation";
import { safeMessage } from "@/lib/utilities/format";
import { saveSolutionOffering } from "@/server/services/offerings";

export async function saveOfferingAction(formData: FormData) {
  const user = await requireUser(["SUPER_ADMIN", "ADMIN"]);
  try {
    await saveSolutionOffering(user, {
      id: field(formData, "id"),
      name: field(formData, "name"),
      summary: field(formData, "summary"),
      approach: field(formData, "approach"),
      href: field(formData, "href"),
      features: String(formData.get("features") ?? ""),
      published: formData.get("published") === "true",
      planSlug: String(formData.get("planSlug") ?? ""),
      allowance: String(formData.get("allowance") ?? ""),
      allowanceUnit: String(formData.get("allowanceUnit") ?? ""),
      overageAmount: String(formData.get("overageAmount") ?? ""),
      currency: String(formData.get("currency") ?? "gbp"),
      billingRule: String(formData.get("billingRule") ?? ""),
      sortOrder: String(formData.get("sortOrder") ?? ""),
    });
  } catch (error) {
    redirect(`/admin/offerings?error=${encodeURIComponent(safeMessage(error))}`);
  }
  redirect("/admin/offerings?notice=Offering%20saved");
}
