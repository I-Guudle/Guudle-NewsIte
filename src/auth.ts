import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { randomBytes } from "node:crypto";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { consumeAuthToken, findUsableToken, hashSecret } from "@/server/repositories/tokens";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { proof: {} },
      async authorize(credentials) {
        const proof = credentials?.proof;
        if (typeof proof !== "string" || proof.length < 20) return null;
        const row = await findUsableToken(proof, "SESSION_PROOF");
        if (!row) return null;
        const user = await db.user.findUnique({ where: { id: row.userId }, include: { organization: true } });
        if (!user || user.status !== "ACTIVE" || user.organization.status === "SUSPENDED") return null;
        await consumeAuthToken(row.id);
        const sessionKey = randomBytes(32).toString("base64url");
        await db.session.create({
          data: {
            userId: user.id,
            tokenHash: hashSecret(sessionKey),
            expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
          },
        });
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          organizationId: user.organizationId,
          sessionKey,
        };
      },
    }),
  ],
});
