import Link from "next/link";
import { Gem, Mail, MapPin } from "lucide-react";

const CURRENT_YEAR = 2026;

const footerLinks = {
  Marketplace: [
    { label: "Browse Gems", href: "/marketplace" },
    { label: "Live Auctions", href: "/auctions" },
    { label: "Market Overview", href: "/market-overview" },
    { label: "Gem Dealers", href: "/dealers" },
    { label: "Gem Passport", href: "/gem-passport" },
  ],
  Company: [
    { label: "About CGX", href: "/about" },
    { label: "Sri Lankan Heritage", href: "/heritage" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
    { label: "FAQ", href: "/faq" },
  ],
  Legal: [
    { label: "Terms of Service", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Seller Agreement", href: "/terms#seller" },
    { label: "Buyer Protection", href: "/terms#buyer" },
  ],
};

const gemTypes = ["Ceylon Sapphire", "Ruby", "Alexandrite", "Cat's Eye", "Spinel", "Tourmaline"];

export function PublicFooter() {
  return (
    <footer className="bg-[var(--cgx-midnight)] text-[var(--cgx-pearl)]">
      {/* Top section */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B43A8] to-[#2878DB] shadow-lg">
                <Gem className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-white">CGX</p>
                <p className="text-xs text-[var(--cgx-crystal)] tracking-widest">CEYLON GEM EXCHANGE</p>
              </div>
            </Link>
            <p className="text-sm text-[var(--cgx-crystal)] leading-relaxed max-w-sm">
              Connecting Ceylon&apos;s finest gemstones with the world. The most trusted international gemstone marketplace for buyers and sellers worldwide.
            </p>

            {/* Popular gems */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cgx-gold)] mb-3">
                Popular Gems
              </p>
              <div className="flex flex-wrap gap-2">
                {gemTypes.map((gem) => (
                  <span key={gem} className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-[var(--cgx-crystal)] hover:border-[var(--cgx-gold)]/40 hover:text-[var(--cgx-gold)] transition-colors cursor-pointer">
                    {gem}
                  </span>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="mt-6 space-y-2">
              <div className="flex items-center gap-2 text-xs text-[var(--cgx-crystal)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--cgx-gold)]" />
                Ratnapura, Sri Lanka — Gem Capital of the World
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--cgx-crystal)]">
                <Mail className="h-3.5 w-3.5 text-[var(--cgx-gold)]" />
                support@cgxexchange.com
              </div>
            </div>
          </div>

          {/* Nav links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--cgx-gold)]">
                {category}
              </p>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-[var(--cgx-crystal)] hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6 lg:px-8">
          <p className="text-xs text-[var(--cgx-crystal)]">
            © {CURRENT_YEAR} CGX – Ceylon Gem Exchange. Developed by FUTUREYS.
          </p>
          <p className="text-xs text-[var(--cgx-crystal)]/60">
            Physical gemstone marketplace · Not an investment platform
          </p>
        </div>
      </div>
    </footer>
  );
}
