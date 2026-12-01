import Link from "next/link";
import { CgxLogo } from "@/components/common/CgxLogo";
import { adminNavItems } from "@/config/navigation.config";
import { RequireAuthGuard } from "@/features/auth/components/RequireAuthGuard";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuthGuard requiredRole="admin">
      <div
        data-theme="dark"
        className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      >
        <aside className="hidden lg:flex w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <Link href="/" className="group mb-6 block px-1">
            <CgxLogo variant="portal" subtitle="Administration" />
          </Link>
          <nav className="flex flex-col gap-1">
            {adminNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              Centralized Administration Portal
            </span>
            <span className="rounded bg-[var(--cgx-gold)]/15 px-2.5 py-1 text-xs font-medium text-[var(--cgx-gold)]">
              RBAC Protected
            </span>
          </header>
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </RequireAuthGuard>
  );
}
