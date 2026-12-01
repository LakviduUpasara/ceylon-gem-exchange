"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Store } from "lucide-react";
import { CgxLogo } from "@/components/common/CgxLogo";
import { buyerNavItems } from "@/config/navigation.config";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";
import { useAuth } from "@/hooks/useAuth";
import type { ReactNode } from "react";

export default function BuyerLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <RequireAuthGuard requiredRole="buyer">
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
          <header className="h-15 border-b border-[#E2E8F2] bg-white px-6 flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#071B38]">Buyer Trading Workspace</span>
            <div className="flex items-center gap-3">
              {user?.sellerBusiness && (
                <Link
                  href={`/seller/${user.sellerBusiness.businessId}/dashboard`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#087A60]/10 px-3 py-1.5 text-xs font-bold text-[#087A60] hover:bg-[#087A60] hover:text-white transition-colors"
                >
                  <Store className="h-3.5 w-3.5" />
                  Switch to Seller Studio
                </Link>
              )}
              <Link href="/marketplace" className="text-xs font-semibold text-[#0B43A8] hover:underline">
                Browse Vault
              </Link>
              <Link href="/" className="text-xs font-medium text-[#64748B] hover:text-[#071B38]">
                Home
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F2] px-2.5 py-1.5 text-xs font-semibold text-[#64748B] hover:border-[#EA3943]/40 hover:text-[#EA3943] transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </header>
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </RequireAuthGuard>
  );
}
