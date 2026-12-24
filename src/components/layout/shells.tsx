"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { featuredServices } from "@/lib/utilities/marketing-services";

const serviceLinks = featuredServices.map((service) => ({ href: `/services/${service.slug}`, label: service.title }));
const companyLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/request-a-quote", label: "Request a quote" },
  { href: "/request-a-project", label: "Request a project" },
  { href: "/request-a-custom-saas", label: "Request a custom SaaS application" },
  { href: "/book-a-consultation", label: "Book a consultation" },
];

function DropMenu({ label, items, pathname }: { label: string; items: { href: string; label: string }[]; pathname: string }) {
  const [open, setOpen] = useState(false);
  const active = items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  return (
    <li className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        className={`rounded-lg px-3 py-2 text-sm font-semibold ${active ? "text-aqua" : "text-slate-700 hover:text-navy"}`}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
      </button>
      {open ? (
        <ul className="z-20 mt-1 min-w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg md:absolute">
          {items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-navy" onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function MarketingShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const links = [
    { href: "/solutions", label: "Solutions" },
    { href: "/portfolio", label: "Portfolio" },
    { href: "/applications", label: "Applications" },
    { href: "/pricing", label: "Pricing" },
    { href: "/classic", label: "Classic site" },
  ];
  return (
    <div className="min-h-screen bg-[#F5F7FA] text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="leading-tight">
            <span className="block text-sm font-extrabold tracking-wide text-navy">GUUDLE</span>
            <span className="block text-[11px] font-medium text-slate-500">IT SOLUTIONS</span>
          </Link>
          <button type="button" className="btn-ghost md:hidden" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((value) => !value)}>
            Menu
          </button>
          <nav id="site-nav" aria-label="Primary" className={`${open ? "absolute inset-x-0 top-full block border-b bg-white p-4" : "hidden"} md:static md:block md:border-0 md:bg-transparent md:p-0`}>
            <ul className="flex flex-col gap-1 md:flex-row md:items-center">
              <DropMenu label="Services" items={serviceLinks} pathname={pathname} />
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`block rounded-lg px-3 py-2 text-sm font-semibold ${pathname === link.href ? "text-aqua" : "text-slate-700 hover:text-navy"}`} onClick={() => setOpen(false)}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <DropMenu label="Company" items={companyLinks} pathname={pathname} />
              <li>
                <Link href="/login" className="btn-navy mt-2 md:ml-2 md:mt-0">Sign in</Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="mt-16 border-t border-slate-200 bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm md:flex-row md:items-center md:justify-between">
          <p>© 2026 GUUDLE IT SOLUTIONS. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/about" className="hover:text-aqua">About</Link>
            <Link href="/contact" className="hover:text-aqua">Contact</Link>
            <Link href="/legal/privacy" className="hover:text-aqua">Privacy</Link>
            <Link href="/legal/terms" className="hover:text-aqua">Terms</Link>
            <Link href="/register" className="hover:text-aqua">Create account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AppFrame({
  home,
  title,
  subtitle,
  user,
  links,
  children,
}: {
  home: string;
  title: string;
  subtitle: string;
  user: { name: string; email: string; role: string };
  links: { href: string; label: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#F3F6FB] text-ink md:grid md:grid-cols-[260px_1fr]">
      <aside className={`${open ? "block" : "hidden"} max-h-screen overflow-y-auto bg-navy p-4 text-white md:sticky md:top-0 md:block`}>
        <Link href={home} className="block px-2 pb-4">
          <strong className="block text-sm">{title}</strong>
          <small className="text-xs text-white/60">{subtitle}</small>
        </Link>
        <nav aria-label={title} className="flex flex-col gap-1">
          {links.map((link) => {
            const active = pathname === link.href || (link.href !== home && pathname.startsWith(link.href));
            return (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={`rounded-xl px-3 py-2 text-sm font-semibold ${active ? "bg-aqua/20 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                {link.label}
              </Link>
            );
          })}
        </nav>
        <form action="/api/auth/logout" method="post" className="mt-6 border-t border-white/10 pt-4">
          <p className="px-2 text-xs text-white/70">{user.name}</p>
          <p className="px-2 pb-3 text-xs text-white/50">{user.email}</p>
          <button className="btn-ghost w-full text-navy" type="submit">Sign out</button>
        </form>
      </aside>
      <div>
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:px-8">
          <button type="button" className="btn-ghost md:hidden" onClick={() => setOpen((value) => !value)} aria-label="Open menu">
            Menu
          </button>
          <p className="text-sm text-slate-500">{user.role.replaceAll("_", " ")}</p>
        </header>
        <div className="px-4 py-6 md:px-8">{children}</div>
      </div>
    </div>
  );
}
