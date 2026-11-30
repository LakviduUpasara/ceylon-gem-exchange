"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Search, ShieldCheck } from "lucide-react";
import { publicNavItems } from "@/config/navigation.config";
import { CgxLogo } from "@/components/common/CgxLogo";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#D4AF37]/20 bg-[#040F21]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Official CGX Brand Logo */}
        <Link href="/" className="group shrink-0">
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
          <Link
            href="/marketplace"
            aria-label="Search gemstones"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-md border border-white/10 text-white/80 hover:border-[#D4AF37]/40 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href="/buyer/dashboard"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs font-medium text-[#B8D5F5] hover:border-white/25 hover:text-white transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#16C784]" />
            Portals
          </Link>

          <Link
            href="/login"
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-md px-3.5 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white transition-colors"
          >
            Sign In
          </Link>

          <Link href="/register" className="hidden sm:block">
            <Button
              size="sm"
              className="h-9 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-4 text-xs font-bold tracking-wide text-[#071B38] shadow-md shadow-[#D4AF37]/20 hover:opacity-95"
            >
              Join Exchange
            </Button>
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white hover:bg-white/10"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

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
          <div className="pt-3 flex flex-col gap-2 border-t border-white/10">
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
          </div>
        </div>
      )}
    </header>
  );
}
