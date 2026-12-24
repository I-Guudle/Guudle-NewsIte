import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { Role } from "@/lib/permissions";

export const SESSION_COOKIE = "guudle_session";

export type SessionToken = {
  id: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string;
};

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters");
  }
  return new TextEncoder().encode(value);
}

export async function signSession(session: SessionToken) {
  const payload: JWTPayload = {
    email: session.email,
    name: session.name,
    role: session.role,
    organizationId: session.organizationId,
  };
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.id)
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
}

export async function verifySession(token: string): Promise<SessionToken | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    const role = payload.role;
    if (role !== "SUPER_ADMIN" && role !== "ADMIN" && role !== "STAFF" && role !== "CLIENT") return null;
    if (typeof payload.email !== "string" || typeof payload.name !== "string" || typeof payload.organizationId !== "string" || !payload.sub) {
      return null;
    }
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role,
      organizationId: payload.organizationId,
    };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge = 60 * 60 * 12) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function readCookie(header: string | null, name: string) {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}
