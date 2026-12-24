import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

const nextConfig: NextConfig = {
  outputFileTracingRoot: projectRoot,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/index.html", destination: "/classic", permanent: false },
      { source: "/admin", destination: "/admin/dashboard", permanent: false },
      { source: "/portal", destination: "/portal/dashboard", permanent: false },
      { source: "/work", destination: "/portfolio", permanent: false },
      { source: "/industries", destination: "/solutions", permanent: false },
      { source: "/admin/tickets", destination: "/admin/support", permanent: false },
      { source: "/admin/tickets/:path*", destination: "/admin/support/:path*", permanent: false },
      { source: "/portal/tickets", destination: "/portal/support", permanent: false },
      { source: "/portal/tickets/:path*", destination: "/portal/support/:path*", permanent: false },
      { source: "/admin/catalog", destination: "/admin/services", permanent: false },
      { source: "/admin/audit", destination: "/admin/audit-logs", permanent: false },
      { source: "/admin/health", destination: "/admin/settings", permanent: false },
      { source: "/portal/billing", destination: "/portal/subscriptions", permanent: false },
      { source: "/request-project", destination: "/request-a-project", permanent: false },
      { source: "/request-saas", destination: "/request-a-custom-saas", permanent: false },
      { source: "/quote", destination: "/request-a-quote", permanent: false },
      { source: "/consultation", destination: "/book-a-consultation", permanent: false },
    ];
  },
  async rewrites() {
    return [{ source: "/api/stripe/webhook", destination: "/api/webhooks/stripe" }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
