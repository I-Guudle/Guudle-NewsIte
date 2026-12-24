import { describe, expect, it } from "vitest";
import { demoRegistry, demoReturnPath, resolveDemo } from "../../demos/registry";

describe("demo registry", () => {
  it("maps every application to an internal demo and trial route", () => {
    expect(Object.keys(demoRegistry)).toHaveLength(11);
    for (const [slug, entry] of Object.entries(demoRegistry)) {
      expect(resolveDemo(slug)?.demoPath).toBe(`/applications/${slug}/demo`);
      expect(entry.trialPath).toBe(`/trial/${slug}`);
      expect(entry.enabled).toBe(true);
    }
  });

  it("rejects a slug or return path that is not in the registry", () => {
    expect(resolveDemo("https://example.com")).toBeNull();
    expect(demoReturnPath("https://example.com/applications/crm/demo")).toBeNull();
    expect(demoReturnPath("/applications/crm/demo")).toBe("/applications/crm/demo");
  });
});
