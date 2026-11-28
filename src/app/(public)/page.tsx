import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Gem, Shield, Gavel, ArrowLeftRight, TrendingUp, Star,
  Clock, Users, Globe, Award, ArrowRight, Play, CheckCircle2, Sparkles
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Mock data – real data fetched from Supabase in Phase 2              */
/* ------------------------------------------------------------------ */
const FEATURED_GEMS = [
  {
    id: "1",
    name: "Royal Ceylon Blue Sapphire",
    origin: "Ratnapura, Sri Lanka",
    weight: "5.42 ct",
    price: 18500,
    grade: "AAA",
    type: "Sapphire",
    certified: true,
    color: "from-blue-900 to-blue-600",
    emoji: "💎",
  },
  {
    id: "2",
    name: "Star Ruby – Pigeon Blood",
    origin: "Elahera, Sri Lanka",
    weight: "3.18 ct",
    price: 12800,
    grade: "AA+",
    type: "Ruby",
    certified: true,
    color: "from-red-900 to-rose-600",
    emoji: "🔴",
  },
  {
    id: "3",
    name: "Alexandrite – Colour Change",
    origin: "Okkampitiya, Sri Lanka",
    weight: "2.05 ct",
    price: 22000,
    grade: "AAA",
    type: "Alexandrite",
    certified: true,
    color: "from-purple-900 to-emerald-700",
    emoji: "🟣",
  },
  {
    id: "4",
    name: "Cat's Eye Chrysoberyl",
    origin: "Balangoda, Sri Lanka",
    weight: "4.87 ct",
    price: 9400,
    grade: "AA",
    type: "Cat's Eye",
    certified: true,
    color: "from-yellow-900 to-amber-600",
    emoji: "🟡",
  },
];

const STATS = [
  { label: "Active Listings", value: "12,400+", icon: Gem },
  { label: "Verified Dealers", value: "840+", icon: Shield },
  { label: "Countries Reached", value: "68", icon: Globe },
  { label: "Trades Completed", value: "23,500+", icon: TrendingUp },
];

const LIVE_AUCTIONS = [
  { name: "Padparadscha Sapphire 3.2ct", bid: 8200, endsIn: "2h 14m", bids: 7, hot: true },
  { name: "Ceylon Spinel 4.5ct", bid: 3400, endsIn: "5h 32m", bids: 4, hot: false },
  { name: "Yellow Sapphire 6.1ct", bid: 5800, endsIn: "1h 08m", bids: 12, hot: true },
];

const HOW_IT_WORKS_BUYER = [
  { step: "01", title: "Browse & Discover", desc: "Explore thousands of certified Ceylon gemstones with Digital Gem Passports and lab certificates." },
  { step: "02", title: "Bid or Negotiate", desc: "Join live video auctions or directly negotiate price with verified dealers through our secure trading system." },
  { step: "03", title: "Secure Checkout", desc: "Purchase with confidence — inventory is atomically reserved while you complete payment." },
];

const HOW_IT_WORKS_SELLER = [
  { step: "01", title: "List Your Gems", desc: "Create detailed listings with high-quality media. Issue Digital Gem Passports and attach lab certificates." },
  { step: "02", title: "Manage Your Business", desc: "Set up your business workspace, invite your team, assign roles, and control trading approval limits." },
  { step: "03", title: "Sell Globally", desc: "Reach international buyers via auctions, fixed-price, or direct negotiation. Manage export documents within CGX." },
];

/* ------------------------------------------------------------------ */

export default function HomePage() {
  return (
    <div className="bg-[var(--bg-canvas)]">
      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--cgx-midnight)] via-[var(--cgx-ocean)] to-[#0B43A8]" />
        {/* Decorative pattern */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)`,
            backgroundSize: "20px 20px",
          }}
        />
        {/* Glow blobs */}
        <div aria-hidden className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[var(--cgx-sapphire)]/30 blur-3xl" />
        <div aria-hidden className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-[var(--cgx-gold)]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-3xl">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--cgx-gold)]/30 bg-[var(--cgx-gold)]/10 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--cgx-gold)]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cgx-gold)]">
                Global Ceylon Gem Marketplace
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Where Ceylon&apos;s Finest
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--cgx-gold)] to-[var(--cgx-crystal)]">
                Gems Meet the World
              </span>
            </h1>

            <p className="mt-6 text-lg text-[var(--cgx-crystal)] leading-relaxed max-w-2xl">
              Trade authentic Sri Lankan gemstones — sapphires, rubies, alexandrites, and rare gems — through live auctions, direct negotiation, and instant purchase. Every gem backed by Digital Gem Passport.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/marketplace">
                <Button size="lg" variant="gold" className="gap-2">
                  <Gem className="h-4 w-4" />
                  Explore Marketplace
                </Button>
              </Link>
              <Link href="/auctions">
                <Button
                  size="lg"
                  variant="outline"
                  className="text-white border-white/30 hover:bg-white/10 hover:text-white"
                >
                  <Play className="h-4 w-4" />
                  Watch Live Auctions
                </Button>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="mt-10 flex flex-wrap gap-5">
              {["Gem Passport Verified", "Escrow Protected", "Export Ready", "24/7 Support"].map((t) => (
                <div key={t} className="flex items-center gap-1.5 text-sm text-[var(--cgx-crystal)]">
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* Floating gem preview cards */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 hidden xl:flex flex-col gap-3 w-56">
            {LIVE_AUCTIONS.slice(0, 2).map((a) => (
              <div key={a.name} className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-[var(--cgx-crystal)]">{a.name}</span>
                  {a.hot && <Badge variant="gold" className="text-[9px] px-1.5 py-0.5">🔥 HOT</Badge>}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">${a.bid.toLocaleString()}</span>
                  <div className="flex items-center gap-1 text-[10px] text-[var(--cgx-crystal)]">
                    <Clock className="h-3 w-3" />{a.endsIn}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ STATS ═══════════════════ */}
      <section className="border-b border-[var(--border-subtle)] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--cgx-sapphire)]/10">
                  <Icon className="h-5 w-5 text-[var(--cgx-sapphire)]" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-[var(--cgx-midnight)] cgx-numeric">{value}</p>
                  <p className="text-xs text-[var(--text-muted)]">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ FEATURED GEMS ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cgx-sapphire)]">
              Curated Selection
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-[var(--cgx-midnight)] sm:text-3xl">
              Featured Ceylon Gems
            </h2>
          </div>
          <Link href="/marketplace" className="hidden sm:flex items-center gap-1 text-sm font-medium text-[var(--cgx-sapphire)] hover:underline">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_GEMS.map((gem) => (
            <Link key={gem.id} href={`/gemstones/${gem.id}`} className="group">
              <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-[var(--cgx-sapphire)]/30">
                {/* Gem visual */}
                <div className={`relative h-44 bg-gradient-to-br ${gem.color} flex items-center justify-center`}>
                  <span className="text-6xl drop-shadow-2xl">{gem.emoji}</span>
                  <div className="absolute top-3 left-3">
                    <Badge variant="gold" className="text-[10px]">{gem.type}</Badge>
                  </div>
                  {gem.certified && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-black/40 backdrop-blur-sm px-2 py-0.5">
                      <Shield className="h-3 w-3 text-[var(--color-success)]" />
                      <span className="text-[9px] text-white font-medium">Certified</span>
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 rounded bg-white/10 backdrop-blur-sm px-2 py-0.5">
                    <span className="text-xs font-bold text-white">{gem.grade}</span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-1 group-hover:text-[var(--cgx-sapphire)] transition-colors">
                    {gem.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)] flex items-center gap-1">
                    <MapPinIcon className="h-3 w-3" />{gem.origin}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">Weight</p>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{gem.weight}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[var(--text-muted)]">Price</p>
                      <p className="text-base font-bold text-[var(--cgx-sapphire)] cgx-numeric">
                        ${gem.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════ LIVE AUCTIONS ═══════════════════ */}
      <section className="bg-gradient-to-br from-[var(--cgx-midnight)] to-[var(--cgx-ocean)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-danger)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-danger)]" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-danger)]">Live Now</span>
              </div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Active Auctions</h2>
            </div>
            <Link href="/auctions" className="flex items-center gap-1 text-sm font-medium text-[var(--cgx-crystal)] hover:text-white">
              All auctions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LIVE_AUCTIONS.map((auction) => (
              <Link key={auction.name} href="/auctions">
                <div className="group rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 hover:border-[var(--cgx-gold)]/30 hover:bg-white/8 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-sm font-semibold text-white leading-snug">{auction.name}</h3>
                    {auction.hot && <Badge variant="gold" className="shrink-0 ml-2">🔥 Hot</Badge>}
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-[var(--cgx-crystal)]">Current Bid</p>
                      <p className="text-xl font-bold text-white cgx-numeric">${auction.bid.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[var(--cgx-crystal)]">Ends in</p>
                      <p className="text-sm font-semibold text-[var(--cgx-gold)] flex items-center gap-1 justify-end">
                        <Clock className="h-3.5 w-3.5" />{auction.endsIn}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-[var(--cgx-crystal)]">
                    <Users className="h-3.5 w-3.5" />
                    {auction.bids} bids placed
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link href="/auctions">
              <Button size="lg" variant="gold">
                <Gavel className="h-4 w-4" />
                Join Live Auction
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════ HOW IT WORKS ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--cgx-sapphire)] mb-2">
            Simple & Secure
          </p>
          <h2 className="text-2xl font-bold text-[var(--cgx-midnight)] sm:text-3xl">
            How CGX Works
          </h2>
        </div>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Buyer */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[var(--cgx-sapphire)]/10 px-4 py-1.5">
              <span className="text-xs font-semibold text-[var(--cgx-sapphire)]">For Buyers</span>
            </div>
            <div className="space-y-5">
              {HOW_IT_WORKS_BUYER.map((step) => (
                <div key={step.step} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cgx-sapphire)] text-white text-sm font-bold shadow-md shadow-[var(--cgx-sapphire)]/30">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--text-primary)]">{step.title}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link href="/register?role=buyer">
                <Button size="lg">Start Buying</Button>
              </Link>
            </div>
          </div>

          {/* Seller */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[var(--cgx-emerald)]/10 px-4 py-1.5">
              <span className="text-xs font-semibold text-[var(--cgx-emerald)]">For Sellers</span>
            </div>
            <div className="space-y-5">
              {HOW_IT_WORKS_SELLER.map((step) => (
                <div key={step.step} className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cgx-emerald)] text-white text-sm font-bold shadow-md shadow-[var(--cgx-emerald)]/30">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--text-primary)]">{step.title}</h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link href="/register?role=seller">
                <Button size="lg" className="bg-[var(--cgx-emerald)] hover:bg-[var(--cgx-emerald)]/90">
                  Become a Dealer
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ SRI LANKAN HERITAGE ═══════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[var(--cgx-midnight)] to-[var(--cgx-ocean)]">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`, backgroundSize: "30px 30px" }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--cgx-gold)] mb-3">
                ශ්‍රී ලංකාව • Sri Lanka
              </p>
              <h2 className="text-3xl font-bold text-white sm:text-4xl leading-tight">
                Born from the
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--cgx-gold)] to-[var(--cgx-crystal)]">
                  Island of Gems
                </span>
              </h2>
              <p className="mt-5 text-[var(--cgx-crystal)] leading-relaxed">
                For over 2,500 years, Sri Lanka has been the world&apos;s most celebrated gemstone origin. Known as &ldquo;Ratna Deepa&rdquo; — the Island of Gems — it produces some of the finest Ceylon Sapphires, Rubies, Alexandrites, and Cat&apos;s Eye stones prized by royalty and collectors worldwide.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                {[
                  { label: "Years of Heritage", value: "2,500+" },
                  { label: "Gem Varieties", value: "75+" },
                  { label: "Export Markets", value: "68 Countries" },
                  { label: "UNESCO Recognized", value: "GI Protected" },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-white/10 bg-white/5 p-4">
                    <p className="text-xl font-bold text-[var(--cgx-gold)]">{item.value}</p>
                    <p className="text-xs text-[var(--cgx-crystal)] mt-0.5">{item.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link href="/heritage">
                  <Button variant="outline" className="text-white border-white/30 hover:bg-white/10 hover:text-white">
                    Explore Heritage
                  </Button>
                </Link>
              </div>
            </div>

            {/* Decorative gem grid */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Blue Sapphire", emoji: "💎", origin: "Ratnapura" },
                { label: "Ruby", emoji: "🔴", origin: "Elahera" },
                { label: "Alexandrite", emoji: "🟣", origin: "Okkampitiya" },
                { label: "Cat's Eye", emoji: "🟡", origin: "Balangoda" },
                { label: "Yellow Sapphire", emoji: "💛", origin: "Ratnapura" },
                { label: "Spinel", emoji: "🔮", origin: "Embilipitiya" },
                { label: "Tourmaline", emoji: "🌈", origin: "Matara" },
                { label: "Moonstone", emoji: "🌙", origin: "Meetiyagoda" },
                { label: "Zircon", emoji: "✨", origin: "Eheliyagoda" },
              ].map((gem) => (
                <div key={gem.label} className="rounded-xl border border-white/10 bg-white/5 p-3 text-center hover:border-[var(--cgx-gold)]/30 transition-colors cursor-pointer">
                  <div className="text-2xl mb-1">{gem.emoji}</div>
                  <p className="text-[10px] font-semibold text-white">{gem.label}</p>
                  <p className="text-[9px] text-[var(--cgx-crystal)] mt-0.5">{gem.origin}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ TRUST & PLATFORM ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-[var(--cgx-midnight)] sm:text-3xl">
            Why CGX?
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-sm text-[var(--text-secondary)]">
            Built for professional international gemstone trade with the security and reliability the industry demands.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Shield, title: "Digital Gem Passport", desc: "Every gem gets a unique QR-linked Digital Gem Passport with provenance, certificate chain, and trading history." },
            { icon: Gavel, title: "Authoritative Live Auctions", desc: "WebRTC video + PostgreSQL-backed bidding engine. No client-side bid manipulation possible." },
            { icon: ArrowLeftRight, title: "Atomic Trade Engine", desc: "Direct negotiation with approval workflows. Inventory reservation, price lock, and cart creation in one transaction." },
            { icon: Award, title: "Verified Dealers Only", desc: "Sellers undergo business verification, license review, and admin approval before listing." },
            { icon: Globe, title: "Export-Ready", desc: "Manage export documents, certificates, and international shipping workflows within your seller workspace." },
            { icon: Star, title: "Reputation System", desc: "Transparent buyer reviews, seller ratings, and dispute resolution protect every transaction." },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="p-6 hover:shadow-md transition-shadow hover:border-[var(--cgx-sapphire)]/20">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--cgx-sapphire)]/10 mb-4">
                <Icon className="h-5 w-5 text-[var(--cgx-sapphire)]" />
              </div>
              <h3 className="font-semibold text-[var(--text-primary)]">{title}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ═══════════════════ CTA ═══════════════════ */}
      <section className="mx-4 mb-16 overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--cgx-sapphire)] to-[var(--cgx-midnight)] sm:mx-6 lg:mx-8">
        <div className="mx-auto max-w-7xl px-6 py-16 text-center">
          <Gem className="mx-auto h-10 w-10 text-[var(--cgx-gold)] mb-4" />
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to Trade Ceylon Gems?
          </h2>
          <p className="mt-3 text-[var(--cgx-crystal)] max-w-lg mx-auto">
            Join thousands of dealers and buyers who trust CGX for authentic Ceylon gemstone trading.
          </p>
          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link href="/register">
              <Button size="xl" variant="gold">Create Free Account</Button>
            </Link>
            <Link href="/marketplace">
              <Button size="xl" variant="outline" className="text-white border-white/30 hover:bg-white/10 hover:text-white">
                Browse Gems
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
