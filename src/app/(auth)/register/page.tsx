import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Gem, User, Building2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Join Ceylon Gem Exchange — Buy & Sell Authentic Ceylon Gems.",
  robots: "noindex",
};

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B43A8] to-[#2878DB] shadow-lg">
          <Gem className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">Join CGX</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Start trading Ceylon gems globally</p>
      </div>

      {/* Account type picker */}
      <div className="mb-5 grid grid-cols-2 gap-3">
        <button className="flex flex-col items-center gap-2 rounded-lg border-2 border-[var(--cgx-sapphire)] bg-[var(--cgx-sapphire)]/5 p-4 text-center transition-colors">
          <User className="h-5 w-5 text-[var(--cgx-sapphire)]" />
          <span className="text-sm font-semibold text-[var(--cgx-sapphire)]">Buyer</span>
          <span className="text-[10px] text-[var(--text-muted)]">Browse & purchase gems</span>
        </button>
        <button className="flex flex-col items-center gap-2 rounded-lg border-2 border-[var(--border-strong)] bg-transparent p-4 text-center hover:border-[var(--cgx-sapphire)]/50 transition-colors">
          <Building2 className="h-5 w-5 text-[var(--text-secondary)]" />
          <span className="text-sm font-semibold text-[var(--text-secondary)]">Seller</span>
          <span className="text-[10px] text-[var(--text-muted)]">List & sell your gems</span>
        </button>
      </div>

      <form className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">First name</label>
            <Input placeholder="Kasun" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Last name</label>
            <Input placeholder="Perera" required />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Email address</label>
          <Input type="email" placeholder="you@example.com" required />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Password</label>
          <Input type="password" placeholder="Min. 8 characters" required />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Country</label>
          <select className="flex h-10 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--cgx-sapphire)]">
            <option value="LK">🇱🇰 Sri Lanka</option>
            <option value="US">🇺🇸 United States</option>
            <option value="GB">🇬🇧 United Kingdom</option>
            <option value="SG">🇸🇬 Singapore</option>
            <option value="AE">🇦🇪 UAE</option>
            <option value="JP">🇯🇵 Japan</option>
            <option value="DE">🇩🇪 Germany</option>
            <option value="CH">🇨🇭 Switzerland</option>
            <option value="other">Other</option>
          </select>
        </div>

        <label className="flex gap-2 cursor-pointer">
          <input type="checkbox" className="mt-0.5 rounded border-[var(--border-strong)]" required />
          <span className="text-xs text-[var(--text-muted)]">
            I agree to the{" "}
            <Link href="/terms" className="text-[var(--cgx-sapphire)] hover:underline">Terms of Service</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-[var(--cgx-sapphire)] hover:underline">Privacy Policy</Link>
          </span>
        </label>

        <Button type="submit" size="lg" variant="primary" className="w-full">
          Create Account
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-[var(--text-muted)]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-[var(--cgx-sapphire)] hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
