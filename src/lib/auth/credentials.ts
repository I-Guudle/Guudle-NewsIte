import "server-only";
import { headers } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { hitLimit } from "@/lib/security/rate-limit";

export async function clientIp() {
  const headerStore = await headers();
  return headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "local";
}

async function recordLogin(email: string, success: boolean, userId?: string) {
  const ip = await clientIp();
  await db.loginEvent.create({ data: { email, success, ip, userId: userId ?? null } });
}

export async function authenticate(email: string, password: string) {
  const ip = await clientIp();
  if (hitLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
    throw new Error("Too many sign-in attempts. Try again in a few minutes");
  }
  const user = await db.user.findUnique({ where: { email }, include: { organization: true, mfaFactor: true } });
  if (!user) {
    await bcrypt.hash(password, 12);
    await recordLogin(email, false);
    throw new Error("Email or password is incorrect");
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    await recordLogin(email, false, user.id);
    throw new Error("Email or password is incorrect");
  }
  if (user.status !== "ACTIVE") {
    await recordLogin(email, false, user.id);
    throw new Error("This account is suspended");
  }
  if (user.organization.status === "SUSPENDED") {
    await recordLogin(email, false, user.id);
    throw new Error("This workspace is suspended");
  }
  await recordLogin(email, true, user.id);
  return user;
}
