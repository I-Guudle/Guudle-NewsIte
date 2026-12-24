import { createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/db";

export function hashSecret(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function issueAuthToken(userId: string, purpose: string, hours: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
  await db.authToken.deleteMany({ where: { userId, purpose, usedAt: null } });
  await db.authToken.create({
    data: { userId, purpose, tokenHash: hashSecret(token), expiresAt },
  });
  return token;
}

export async function findUsableToken(token: string, purpose: string) {
  const row = await db.authToken.findUnique({ where: { tokenHash: hashSecret(token) } });
  if (!row || row.purpose !== purpose || row.usedAt || row.expiresAt.getTime() < Date.now()) return null;
  return row;
}

export async function consumeAuthToken(id: string) {
  await db.authToken.update({ where: { id }, data: { usedAt: new Date() } });
}
