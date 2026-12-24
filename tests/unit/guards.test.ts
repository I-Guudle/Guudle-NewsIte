import path from "node:path";
import { describe, expect, it } from "vitest";
import { hitLimit, resetLimits } from "@/lib/security/rate-limit";
import { resolveInside } from "@/lib/security/safe-path";
import { clientMayReadDocument, clientMayReadInvoice } from "@/server/policies/access";
import { homeTenant, tenantForWrite } from "@/server/tenancy/policy";
import { loginSchema, passwordSchema } from "@/lib/validation";

describe("guards", () => {
  it("blocks paths that escape the storage root", () => {
    const root = path.resolve("storage", "private");
    expect(resolveInside(root, ["org", "file.pdf"])).toContain(`${path.sep}org${path.sep}file.pdf`);
    expect(resolveInside(root, ["..", "..", "package.json"])).toBeNull();
  });

  it("rate limits repeated attempts", () => {
    resetLimits();
    expect(hitLimit("login:test", 2, 60_000)).toBe(false);
    expect(hitLimit("login:test", 2, 60_000)).toBe(false);
    expect(hitLimit("login:test", 2, 60_000)).toBe(true);
  });

  it("resolves the tenant from membership and rejects a foreign organization id", () => {
    const home = homeTenant({
      organizationId: "northline",
      role: "OWNER",
      status: "ACTIVE",
      organizationType: "CLIENT",
      organizationStatus: "ACTIVE",
    });
    expect(home.organizationId).toBe("northline");
    expect(() => homeTenant(null)).toThrow(/member/);
    const client = { role: "CLIENT", organizationId: "northline" };
    expect(() => tenantForWrite(client, "malmal", { id: "malmal", type: "CLIENT" })).toThrow(/permission/);
    expect(tenantForWrite(client, undefined, null)).toBe("northline");
    expect(tenantForWrite({ role: "STAFF", organizationId: "guudle" }, "northline", { id: "northline", type: "CLIENT" })).toBe("northline");
    expect(() => tenantForWrite({ role: "STAFF", organizationId: "guudle" }, "guudle", { id: "guudle", type: "INTERNAL" })).toThrow(/client workspace/);
  });

  it("keeps other organizations and hidden records out of the client portal", () => {
    const client = { role: "CLIENT", organizationId: "org-a" };
    expect(clientMayReadDocument(client, { organizationId: "org-b", clientVisible: true })).toBe(false);
    expect(clientMayReadDocument(client, { organizationId: "org-a", clientVisible: false })).toBe(false);
    expect(clientMayReadDocument(client, { organizationId: "org-a", clientVisible: true })).toBe(true);
    expect(clientMayReadInvoice("DRAFT")).toBe(false);
    expect(clientMayReadInvoice("ISSUED")).toBe(true);
  });

  it("requires a real email and a 10 character password", () => {
    expect(passwordSchema.safeParse("short").success).toBe(false);
    expect(loginSchema.safeParse({ email: "not-an-email", password: "whatever" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "Ada@Guudle.Example", password: "secret" }).success).toBe(true);
  });
});
