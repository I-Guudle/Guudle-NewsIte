import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    sessionKey?: string;
    user: {
      id: string;
      role: string;
      organizationId: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    organizationId: string;
    sessionKey: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    organizationId?: string;
    sessionKey?: string;
  }
}
