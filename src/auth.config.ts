import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  pages: { signIn: "/login" },
  cookies: {
    sessionToken: {
      name: "guudle_session",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.organizationId = user.organizationId;
        token.sessionKey = user.sessionKey;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = typeof token.role === "string" ? token.role : "";
      session.user.organizationId = typeof token.organizationId === "string" ? token.organizationId : "";
      session.sessionKey = typeof token.sessionKey === "string" ? token.sessionKey : undefined;
      return session;
    },
  },
} satisfies NextAuthConfig;
