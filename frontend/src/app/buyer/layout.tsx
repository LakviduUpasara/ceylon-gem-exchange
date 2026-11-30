import Link from "next/link";
import { CgxLogo } from "@/components/common/CgxLogo";
import { buyerNavItems } from "@/config/navigation.config";
import type { ReactNode } from "react";

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#F8FAFD] text-[#071B38]">
      <aside className="hidden lg:flex w-64 flex-col border-r border-white/10 bg-[#071B38] p-4 text-white">
        <Link href="/" className="group mb-6 block px-1">
          <CgxLogo variant="portal" subtitle="Buyer Portal" />
        </Link>
        <nav className="flex flex-col gap-1">
          {buyerNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-[#CBD9EE] hover:bg-white/10 hover:text-white transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-15 border-b border-[#E2E8F2] bg-white px-6 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#071B38]">Buyer Trading Workspace</span>
          <div className="flex items-center gap-4">
            <Link href="/marketplace" className="text-xs font-semibold text-[#0B43A8] hover:underline">
              Browse Vault
            </Link>
            <Link href="/" className="text-xs font-medium text-[#64748B] hover:text-[#071B38]">
              Home
            </Link>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
