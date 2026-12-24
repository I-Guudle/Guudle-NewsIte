import "server-only";
import { db } from "@/lib/db";
import { createTotpSecret, decryptSecret, encryptSecret, totpUri, verifyTotp } from "@/lib/auth/mfa";
import { consumeAuthToken, findUsableToken } from "@/server/repositories/tokens";
import type { Actor } from "@/server/services/accounts";

export async function beginMfa(actor: Actor) {
  const secret = createTotpSecret();
  const account = await db.user.findUniqueOrThrow({ where: { id: actor.id } });
  await db.mfaFactor.upsert({
    where: { userId: actor.id },
    create: { userId: actor.id, secretCipher: encryptSecret(secret), confirmed: false },
    update: { secretCipher: encryptSecret(secret), confirmed: false },
  });
  return totpUri(account.email, secret);
}

export async function confirmMfa(actor: Actor, code: string) {
  const factor = await db.mfaFactor.findUnique({ where: { userId: actor.id } });
  if (!factor || !verifyTotp(decryptSecret(factor.secretCipher), code)) throw new Error("That code is not valid");
  await db.mfaFactor.update({ where: { userId: actor.id }, data: { confirmed: true, enabledAt: new Date() } });
}

export async function disableMfa(actor: Actor, code: string) {
  const factor = await db.mfaFactor.findUnique({ where: { userId: actor.id } });
  if (!factor?.confirmed || !verifyTotp(decryptSecret(factor.secretCipher), code)) throw new Error("That code is not valid");
  await db.mfaFactor.delete({ where: { userId: actor.id } });
}

export async function userIdForMfaChallenge(challenge: string, code: string) {
  const row = await findUsableToken(challenge, "MFA_CHALLENGE");
  if (!row) throw new Error("This sign-in challenge expired");
  const factor = await db.mfaFactor.findUnique({ where: { userId: row.userId } });
  if (!factor?.confirmed || !verifyTotp(decryptSecret(factor.secretCipher), code)) throw new Error("That code is not valid");
  await consumeAuthToken(row.id);
  return row.userId;
}
