import { PublicHeader } from "@/components/layout/header/PublicHeader";
import { PublicFooter } from "@/components/layout/footer/PublicFooter";
import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
