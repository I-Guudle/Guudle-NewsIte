import { automationDemo } from "./automation/demo-config";
import { clientCollaborationDemo } from "./client-collaboration/demo-config";
import { crmDemo } from "./crm/demo-config";
import { estimatesDemo } from "./estimates/demo-config";
import { invoicingDemo } from "./invoicing/demo-config";
import { paymentsDemo } from "./payments/demo-config";
import { projectManagementDemo } from "./project-management/demo-config";
import { proposalsDemo } from "./proposals/demo-config";
import { salesDemo } from "./sales/demo-config";
import { taskManagementDemo } from "./task-management/demo-config";
import { timeTrackingDemo } from "./time-tracking/demo-config";

export const demoRegistry = {
  crm: crmDemo,
  sales: salesDemo,
  "project-management": projectManagementDemo,
  "task-management": taskManagementDemo,
  "time-tracking": timeTrackingDemo,
  estimates: estimatesDemo,
  proposals: proposalsDemo,
  invoicing: invoicingDemo,
  payments: paymentsDemo,
  automation: automationDemo,
  "client-collaboration": clientCollaborationDemo,
} as const;

export type DemoSlug = keyof typeof demoRegistry;
export type DemoEntry = (typeof demoRegistry)[DemoSlug];

function internalPath(path: string, prefix: string) {
  return path.startsWith(prefix) && !path.includes("://") && !path.startsWith("//") && !path.includes("\\");
}

export function resolveDemo(slug: string): DemoEntry | null {
  if (!Object.prototype.hasOwnProperty.call(demoRegistry, slug)) return null;
  const entry = demoRegistry[slug as DemoSlug];
  if (!internalPath(entry.demoPath, "/applications/") || !internalPath(entry.trialPath, "/trial/")) return null;
  if (entry.demoPath !== `/applications/${entry.slug}/demo`) return null;
  if (entry.trialPath !== `/trial/${entry.slug}`) return null;
  return entry;
}

export function demoReturnPath(path: string) {
  return Object.values(demoRegistry).find((entry) => entry.enabled && entry.demoPath === path)?.demoPath ?? null;
}

export function demoGate(input: {
  enabled: boolean;
  demoAvailable: boolean;
  demoAccess: "PUBLIC" | "SIGNED_IN" | "DISABLED";
  maintenance: boolean;
  signedIn: boolean;
}) {
  if (!input.enabled || !input.demoAvailable || input.demoAccess === "DISABLED") return "unavailable" as const;
  if (input.maintenance) return "maintenance" as const;
  if (input.demoAccess === "SIGNED_IN" && !input.signedIn) return "sign-in" as const;
  return "open" as const;
}
