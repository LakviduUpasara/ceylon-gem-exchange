"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--cgx-sapphire)]">
        Ceylon Gem Exchange
      </p>
      <h1 className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
        Something went wrong
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        An unexpected error occurred while processing your request.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-md bg-[var(--cgx-sapphire)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--cgx-royal-blue)] transition-colors"
      >
        Try again
      </button>
    </main>
  );
}
