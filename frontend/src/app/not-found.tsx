import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--cgx-gold)]">
        404 — Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[var(--text-primary)]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
        The requested gemstone listing, dealer profile, or page could not be found.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-[var(--cgx-sapphire)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--cgx-royal-blue)] transition-colors"
      >
        Return to Exchange
      </Link>
    </main>
  );
}
