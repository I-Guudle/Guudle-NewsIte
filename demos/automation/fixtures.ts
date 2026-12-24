import type { DemoLog, DemoRule } from "../shared/demo-fixtures";

export const automationRules: DemoRule[] = [
  { id: "rule-1", name: "Sample follow-up", trigger: "When a sample deal is marked Won" },
];

export const automationLogs: DemoLog[] = [
  { id: "log-1", message: "No production workflow has run." },
];
