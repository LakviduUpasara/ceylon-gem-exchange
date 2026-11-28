import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--cgx-midnight)] px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2.5 text-white">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[var(--cgx-sapphire)] text-xs font-bold tracking-wider">
          CGX
        </span>
        <span className="text-lg font-semibold tracking-tight">
          Ceylon Gem Exchange
        </span>
      </Link>
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-xl">
        {children}
      </div>
    </div>
  );
}
