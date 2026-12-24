import "server-only";
import { db } from "@/lib/db";
import { assertCan, centsToDecimalString, moneyToCents } from "@/lib/permissions";
import { audit, type Actor } from "@/server/services/accounts";

const APPROACHES = new Set(["SUBSCRIPTION", "USAGE", "CUSTOM"]);

export async function saveSolutionOffering(actor: Actor, input: {
  id: string;
  name: string;
  summary: string;
  approach: string;
  href: string;
  features: string;
  published: boolean;
  planSlug?: string;
  allowance?: string;
  allowanceUnit?: string;
  overageAmount?: string;
  currency: string;
  billingRule?: string;
  sortOrder?: string;
}) {
  assertCan(actor, "catalog:write");
  if (!input.name.trim() || !input.summary.trim() || !input.href.trim()) throw new Error("Name, summary, and page path are required");
  if (!APPROACHES.has(input.approach)) throw new Error("Choose a pricing approach");
  const approach = input.approach as "SUBSCRIPTION" | "USAGE" | "CUSTOM";
  const allowance = input.allowance ? Number(input.allowance) : null;
  if (allowance != null && (!Number.isInteger(allowance) || allowance < 0)) throw new Error("Allowance must be a whole number");
  const overageAmount = approach === "USAGE" && input.overageAmount
    ? centsToDecimalString(moneyToCents(input.overageAmount))
    : null;
  const row = await db.solutionOffering.update({
    where: { id: input.id },
    data: {
      name: input.name,
      summary: input.summary,
      approach,
      href: input.href,
      features: input.features.split("\n").map((line) => line.trim()).filter(Boolean),
      published: input.published,
      planSlug: input.planSlug || null,
      allowance: approach === "USAGE" ? allowance : null,
      allowanceUnit: approach === "USAGE" ? input.allowanceUnit || null : null,
      overageAmount,
      currency: input.currency || "gbp",
      billingRule: input.billingRule || null,
      sortOrder: input.sortOrder ? Number(input.sortOrder) : undefined,
    },
  });
  await audit(actor.id, "offering.update", "SolutionOffering", row.id, { approach: row.approach, published: row.published });
  return row;
}
