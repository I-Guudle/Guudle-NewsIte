import { describe, expect, it } from "vitest";
import { remainingTrial, trialEndsAt } from "@/lib/catalog/modules";

describe("seven-day trial window", () => {
  it("stores a 7-day trial as 168 hours", () => {
    const start = new Date("2026-10-12T12:00:00.000Z");
    const end = trialEndsAt(start, 7);
    expect(end.getTime() - start.getTime()).toBe(168 * 60 * 60 * 1000);
  });

  it("reports expiry from the stored end timestamp", () => {
    const ends = new Date(Date.now() - 1000);
    expect(remainingTrial(ends)?.expired).toBe(true);
    const future = new Date(Date.now() + 3 * 60 * 60 * 1000);
    expect(remainingTrial(future)?.expired).toBe(false);
  });
});
