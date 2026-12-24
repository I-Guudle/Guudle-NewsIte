import "server-only";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { consumeAuthToken, findUsableToken, issueAuthToken } from "@/server/repositories/tokens";

export function mailStatus() {
  return { configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM) };
}

export function mailNotice() {
  if (mailStatus().configured) return "Email delivery is configured.";
  return "SMTP_HOST and SMTP_FROM are not set, so no email was sent.";
}

export async function issuePasswordReset(email: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.status !== "ACTIVE") return null;
  return issueAuthToken(user.id, "PASSWORD_RESET", 1);
}

export async function resetPassword(token: string, password: string) {
  const row = await findUsableToken(token, "PASSWORD_RESET");
  if (!row) throw new Error("This reset link is invalid or expired");
  const passwordHash = (await bcrypt.hash(password, 12)) as string;
  await db.user.update({ where: { id: row.userId }, data: { passwordHash } });
  await consumeAuthToken(row.id);
}

export async function issueEmailVerification(userId: string) {
  return issueAuthToken(userId, "EMAIL_VERIFY", 24);
}

export async function confirmEmail(token: string) {
  const row = await findUsableToken(token, "EMAIL_VERIFY");
  if (!row) throw new Error("This verification link is invalid or expired");
  await db.user.update({ where: { id: row.userId }, data: { emailVerifiedAt: new Date() } });
  await consumeAuthToken(row.id);
}
