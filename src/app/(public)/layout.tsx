import Link from "next/link";
import { publicNavItems } from "@/config/navigation.config";
import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--cgx-sapphire)] text-xs font-bold tracking-wider text-white">
              CGX
            </span>
            <span className="font-semibold tracking-tight text-[var(--cgx-midnight)]">
              Ceylon Gem Exchange
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]">
            {publicNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[var(--cgx-sapphire)] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-[var(--cgx-sapphire)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--cgx-royal-blue)] transition-colors"
            >
              Join Exchange
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--cgx-midnight)] text-[var(--cgx-pearl)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="font-semibold tracking-wide">
              CGX — Ceylon Gem Exchange
            </p>
            <p className="text-xs text-[var(--cgx-crystal)]">
              Connecting Ceylon Gems to the World. Developed by FUTUREYS.
            </p>
          </div>
          <div className="flex gap-6 text-xs text-[var(--cgx-crystal)]">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
