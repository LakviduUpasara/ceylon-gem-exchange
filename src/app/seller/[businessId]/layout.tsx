import Link from "next/link";
import { getSellerNavItems } from "@/config/navigation.config";
import type { ReactNode } from "react";

export default async function SellerBusinessLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ businessId: string }>;
}) {
  const { businessId } = await params;
  const navItems = getSellerNavItems(businessId);

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <aside className="hidden lg:flex w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-6 px-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cgx-sapphire)]">
            Seller Workspace
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold">{businessId}</p>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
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
            Multi-Tenant Business Portal
          </span>
          <span className="rounded bg-[var(--cgx-emerald)]/10 px-2.5 py-1 text-xs font-medium text-[var(--cgx-emerald)]">
            Tenant Scoped
          </span>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
