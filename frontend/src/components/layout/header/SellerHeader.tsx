"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Package,
  PlusCircle,
  ArrowLeftRight,
  Radio,
  Menu,
  X,
  ShoppingBag,
} from "lucide-react";
import { CgxLogo } from "@/components/common/CgxLogo";
import { CurrencySelector } from "@/components/common/CurrencySelector";
import { AccountMenuSwitcher } from "@/features/auth/components/AccountMenuSwitcher";
import { useAuth } from "@/hooks/useAuth";

export function SellerHeader() {
  const params = useParams<{ businessId?: string }>();
  const searchParams = useSearchParams();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const businessId = params?.businessId ?? user?.sellerBusiness?.businessId ?? "studio";
  const baseHref = `/seller/${businessId}/dashboard`;
  const activeTab = searchParams.get("tab") ?? "vault";
  const activeAction = searchParams.get("action");

  const sellerNav = [
    {
      label: "Gem Vault",
      href: `${baseHref}?tab=vault`,
      icon: Package,
      isActive: activeTab === "vault" && activeAction !== "add",
    },
    {
      label: "Publish Gem",
      href: `${baseHref}?tab=vault&action=add`,
      icon: PlusCircle,
      isActive: activeTab === "vault" && activeAction === "add",
    },
    {
      label: "Offers & Bids",
      href: `${baseHref}?tab=offers`,
      icon: ArrowLeftRight,
      isActive: activeTab === "offers",
    },
    {
      label: "Live Video Desk",
      href: `${baseHref}?tab=live`,
      icon: Radio,
      isActive: activeTab === "live",
      isLiveLink: true,
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#16C784]/25 bg-[#040F21]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: CGX Seller Studio Brand */}
        <Link href={baseHref} className="flex shrink-0 items-center gap-2.5">
          <CgxLogo variant="portal" subtitle="Seller Studio" />
        </Link>

        {/* Center: Dedicated Seller-Only Navigation */}
        <nav
          aria-label="Seller Studio Navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {sellerNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                  item.isActive
                    ? "bg-[#087A60]/25 text-white ring-1 ring-[#16C784]/45"
                    : "text-[#CBD9EE] hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${
                    item.isLiveLink
                      ? "text-[#FF8A90]"
                      : item.isActive
                        ? "text-[#16C784]"
                        : "text-[#9BB4D8]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Currency + Buyer/Seller Switcher + Profile (No Buyer-only My Trades button) */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <CurrencySelector />
          </div>

          <AccountMenuSwitcher hideBuyerQuickLinks />

          <button
            type="button"
            aria-label="Toggle seller menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Seller Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#040F21] px-4 py-4 space-y-1.5">
          {sellerNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  item.isActive
                    ? "bg-[#087A60]/25 text-white"
                    : "text-[#CBD9EE] hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 text-[#16C784]" />
                {item.label}
              </Link>
            );
          })}

          <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
            <CurrencySelector compact />
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 py-2 text-xs font-bold text-white"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#93C5FD]" />
              Switch to Buyer Mode
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                setMobileOpen(false);
              }}
              className="flex w-full items-center justify-center rounded-lg border border-[#EA3943]/40 py-2 text-xs font-bold text-[#FF9AA0]"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
