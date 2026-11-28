"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Gem, Search } from "lucide-react";
import { publicNavItems } from "@/config/navigation.config";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B43A8] to-[#2878DB] shadow-md shadow-[#0B43A8]/30">
            <Gem className="h-5 w-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-bold text-[var(--cgx-midnight)] leading-none">CGX</p>
            <p className="text-[10px] text-[var(--text-muted)] leading-none tracking-wider">CEYLON GEM EXCHANGE</p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {publicNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative px-3.5 py-2 text-sm font-medium rounded-md transition-colors",
                pathname === item.href
                  ? "text-[var(--cgx-sapphire)] bg-[var(--cgx-sapphire)]/8"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button className="hidden sm:flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors">
            <Search className="h-4 w-4" />
          </button>

          <Link href="/login" className="hidden sm:block">
            <Button variant="ghost" size="sm">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" className="hidden sm:flex">
              Join Exchange
            </Button>
          </Link>

          <button
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-white px-4 py-4 space-y-1">
          {publicNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] rounded-md hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col gap-2 border-t border-[var(--border-subtle)]">
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" size="md" className="w-full">Sign In</Button>
            </Link>
            <Link href="/register" onClick={() => setMobileOpen(false)}>
              <Button size="md" className="w-full">Join Exchange</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
