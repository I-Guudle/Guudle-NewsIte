import { expect, test } from "@playwright/test";

const adminEmail = process.env.E2E_ADMIN_EMAIL || "admin@guudle.example";
const adminPassword = process.env.E2E_ADMIN_PASSWORD || "ChangeMe-Admin-2026!";
const clientEmail = process.env.E2E_CLIENT_EMAIL || "amira@northline.example";
const clientPassword = process.env.E2E_CLIENT_PASSWORD || "ChangeMe-Client-2026!";

test("client signs in and only sees their workspace", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(clientEmail);
  await page.getByLabel("Password").fill("wrong-password-value");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert")).toContainText("incorrect");

  await page.getByLabel("Work email").fill(clientEmail);
  await page.getByLabel("Password").fill(clientPassword);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/portal/);
  await expect(page.getByRole("heading", { name: "Northline Logistics" })).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/portal/);
});

test("admin signs in and sees the seeded client", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(adminEmail);
  await page.getByLabel("Password").fill(adminPassword);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/admin/);
  await page.goto("/admin/clients");
  await expect(page.getByText("Northline Logistics")).toBeVisible();
  await page.goto("/portal");
  await expect(page).toHaveURL(/\/admin/);
});
