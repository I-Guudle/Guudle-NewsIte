import type { DemoTask } from "../shared/demo-fixtures";

export const taskStatuses = ["To do", "Doing", "Done"] as const;

export const taskFixtures: DemoTask[] = [
  { id: "task-1", title: "Sample onboarding task", owner: "Sample owner", status: "To do" },
  { id: "task-2", title: "Sample review task", owner: "Sample reviewer", status: "Doing" },
];
