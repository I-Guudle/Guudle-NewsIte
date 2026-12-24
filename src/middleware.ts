import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

const APP_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export default auth((request) => {
  const { pathname } = request.nextUrl;
  const role = request.auth?.user?.role;
  const session = Boolean(request.auth?.user?.id);
  const isApp = pathname.startsWith("/admin") || pathname.startsWith("/portal") || pathname.startsWith("/api/v1");

  if (pathname.startsWith("/api/v1")) {
    if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    const response = NextResponse.next();
    response.headers.set("Content-Security-Policy", APP_CSP);
    return response;
  }

  if (pathname.startsWith("/admin")) {
    if (!session) return NextResponse.redirect(new URL("/login", request.url));
    if (role === "CLIENT") return NextResponse.redirect(new URL("/portal/dashboard", request.url));
  }

  if (pathname.startsWith("/portal")) {
    if (!session) return NextResponse.redirect(new URL("/login", request.url));
    if (role !== "CLIENT") return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  const response = NextResponse.next();
  const authPage = pathname === "/login" || pathname.startsWith("/login/") || pathname === "/register" || pathname === "/forgot-password" || pathname === "/reset-password" || pathname === "/verify-email" || pathname === "/accept-invite";
  if (isApp || authPage) {
    response.headers.set("Content-Security-Policy", APP_CSP);
    response.headers.set("X-Frame-Options", "DENY");
  }
  return response;
});

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*", "/api/v1/:path*", "/login", "/login/:path*", "/register", "/forgot-password", "/reset-password", "/verify-email", "/accept-invite"],
};
