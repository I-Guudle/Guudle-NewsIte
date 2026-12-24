import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "GUUDLE SaaS Platform", template: "%s · GUUDLE" },
  description: "GUUDLE IT SOLUTIONS platform for clients, projects, subscriptions, invoices, and support.",
  applicationName: "GUUDLE SaaS Platform",
  authors: [{ name: "GUUDLE IT SOLUTIONS" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
