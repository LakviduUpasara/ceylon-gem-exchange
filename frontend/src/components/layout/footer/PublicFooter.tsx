import Link from "next/link";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { CgxLogo } from "@/components/common/CgxLogo";

const CURRENT_YEAR = 2026;

const footerLinks = {
  Exchange: [
    { label: "Gemstone Marketplace", href: "/marketplace" },
    { label: "Live Video Auctions", href: "/auctions" },
    { label: "Market Overview", href: "/market-overview" },
    { label: "Verified Dealers", href: "/dealers" },
    { label: "Digital Gem Passport", href: "/gem-passport/demo" },
  ],
  Portals: [
    { label: "Buyer Trading Portal", href: "/buyer/dashboard" },
    { label: "Seller Business Portal", href: "/seller/lanka-gems/dashboard" },
    { label: "Administration Portal", href: "/admin/dashboard" },
    { label: "Dealer Verification", href: "/register" },
  ],
  Heritage: [
    { label: "Island of Gems (Ratna Deepa)", href: "/heritage" },
    { label: "About CGX & FUTUREYS", href: "/about" },
    { label: "Terms of Trade", href: "/terms" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
};

export function PublicFooter() {
  return (
    <footer className="relative bg-[#040F21] text-[#CBD9EE]">
      <div className="cgx-gold-line h-px w-full" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block">
              <CgxLogo variant="full" className="w-56" />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#9BB2D1]">
              An international physical gemstone trading marketplace uniting Sri Lanka&apos;s
              centuries-old gem heritage with institutional-grade trading, live auctions, and
              Digital Gem Passports.
            </p>

            <div className="mt-6 space-y-2.5 text-xs text-[#B8D5F5]">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                Ratnapura &amp; Colombo, Sri Lanka — රත්න ද්වීපය
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#D4AF37]" />
                trade@cgxexchange.com
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16C784]" />
                Physical Gemstone Marketplace · NGJA Export-Aligned Workflows
              </div>
            </div>
          </div>

          {/* Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8CC6E]">
                {category}
              </p>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#9BB2D1] hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-[#8FA6C7] sm:flex-row sm:px-6 lg:px-8">
          <p>© {CURRENT_YEAR} CGX – Ceylon Gem Exchange. Engineered by FUTUREYS.</p>
          <p className="text-[#8FA6C7]/75">
            Physical gemstone trading platform · Not a securities exchange or investment platform
          </p>
        </div>
      </div>
    </footer>
  );
}
