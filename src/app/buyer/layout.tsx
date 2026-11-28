import Link from "next/link";
import { buyerNavItems } from "@/config/navigation.config";
import type { ReactNode } from "react";

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <aside className="hidden lg:flex w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <Link href="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[var(--cgx-sapphire)] text-xs font-bold text-white">
            CGX
          </span>
          <span className="text-sm font-semibold">Buyer Portal</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {buyerNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 flex items-center justify-between">
          <span className="text-sm font-medium text-[var(--text-secondary)]">
            Buyer Workspace
          </span>
          <Link href="/marketplace" className="text-xs font-medium text-[var(--cgx-sapphire)]">
            Browse Marketplace
          </Link>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
