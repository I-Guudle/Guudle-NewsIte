import { MarketingShell } from "@/components/layout/shells";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <MarketingShell>{children}</MarketingShell>;
}
