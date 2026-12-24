import { NextResponse } from "next/server";
import { getSession, type Actor } from "@/lib/auth";
import { hitLimit } from "@/lib/security/rate-limit";
import { safeMessage } from "@/lib/utilities/format";

export function apiJson<T>(body: T, status = 200) {
  return NextResponse.json(body, { status });
}

export function apiError(error: unknown, fallback = "The request could not be completed") {
  const message = safeMessage(error) === "The change could not be saved" ? fallback : safeMessage(error);
  const status = /permission|do not have/i.test(message) ? 403 : /not found/i.test(message) ? 404 : /too many/i.test(message) ? 429 : 400;
  return apiJson({ error: message }, status);
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function limitRequest(request: Request, bucket: string, limit = 60) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (hitLimit(`api:${bucket}:${ip}`, limit, 60 * 1000)) {
    return apiJson({ error: "Too many requests. Try again shortly." }, 429);
  }
  return null;
}

export async function requireApiUser(): Promise<{ user: Actor } | { response: NextResponse }> {
  const user = await getSession();
  if (!user) return { response: apiJson({ error: "Authentication required" }, 401) };
  return { user };
}
