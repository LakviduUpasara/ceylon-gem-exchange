"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Search } from "lucide-react";
import { publicNavItems } from "@/config/navigation.config";
import { CgxLogo } from "@/components/common/CgxLogo";
import { CurrencySelector } from "@/components/common/CurrencySelector";
import { NavbarSearchDrawer } from "@/components/layout/header/NavbarSearchDrawer";
import { AccountMenuSwitcher } from "@/features/auth/components/AccountMenuSwitcher";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#D4AF37]/20 bg-[#040F21]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Official CGX Brand Logo */}
        <Link href="/" className="group shrink-0" onClick={() => setSearchOpen(false)}>
          <CgxLogo variant="navbar" />
        </Link>

        {/* Desktop Navigation — High Contrast Crystal White */}
        <nav className="hidden lg:flex items-center gap-1">
          {publicNavItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSearchOpen(false)}
                className={cn(
                  "relative px-4 py-2 text-sm font-medium rounded-md transition-all",
                  active
                    ? "text-[#E8CC6E] bg-white/8"
                    : "text-white/85 hover:text-white hover:bg-white/6"
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-[#D4AF37]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <CurrencySelector />
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            aria-expanded={searchOpen}
            aria-label="Toggle gemstone search bar"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg border transition-all",
              searchOpen
                ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#E8CC6E]"
                : "border-white/15 bg-white/5 text-white/85 hover:border-[#D4AF37]/50 hover:bg-white/10 hover:text-white"
            )}
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <AccountMenuSwitcher />

          <button
            type="button"
            aria-label="Toggle menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white hover:bg-white/10"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              setSearchOpen(false);
            }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Luxury Concierge Search Panel */}
      <NavbarSearchDrawer open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#040F21] px-4 py-4 space-y-1">
          {publicNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center px-3 py-2.5 text-sm font-medium text-white/90 rounded-md hover:bg-white/10 hover:text-[#E8CC6E]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col gap-2.5 border-t border-white/10">
            <CurrencySelector compact />
            {isAuthenticated && user ? (
              <>
                <Link href="/my-trades" onClick={() => setMobileOpen(false)}>
                  <Button
                    size="md"
                    className="w-full bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] font-bold text-[#071B38]"
                  >
                    My Bids &amp; Accepted Trades
                  </Button>
                </Link>
                <Link href="/settings" onClick={() => setMobileOpen(false)}>
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full border-white/25 text-white hover:bg-white/10 hover:text-white"
                  >
                    Account &amp; Shipping ({user.firstName})
                  </Button>
                </Link>
                {user.sellerBusiness ? (
                  <Link
                    href={`/seller/${user.sellerBusiness.businessId}/dashboard`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Button size="md" className="w-full bg-[#087A60] font-bold text-white">
                      Seller Studio · {user.sellerBusiness.businessName}
                    </Button>
                  </Link>
                ) : (
                  <Link href="/seller/register" onClick={() => setMobileOpen(false)}>
                    <Button size="md" className="w-full bg-[#087A60] font-bold text-white">
                      Open Seller Showroom
                    </Button>
                  </Link>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="w-full border-[#EA3943]/40 text-[#FF9AA0] hover:bg-[#EA3943]/15"
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button
                    variant="outline"
                    size="md"
                    className="w-full border-white/25 text-white hover:bg-white/10 hover:text-white"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="gold" size="md" className="w-full font-bold">
                    Join Exchange
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
