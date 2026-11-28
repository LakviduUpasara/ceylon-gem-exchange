import Link from "next/link";

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold text-[var(--text-primary)]">
        Sign in to CGX
      </h1>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Authentication via Supabase Auth will be wired in the Auth module phase.
      </p>
      <div className="mt-6 flex items-center justify-between text-xs text-[var(--text-muted)]">
        <Link href="/register" className="text-[var(--cgx-sapphire)] hover:underline">
          Create an account
        </Link>
        <Link href="/forgot-password" className="hover:underline">
          Forgot password?
        </Link>
      </div>
    </div>
  );
}
