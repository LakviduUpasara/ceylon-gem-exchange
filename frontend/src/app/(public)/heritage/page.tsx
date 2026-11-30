import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Gem,
  Radio,
  Award,
  Landmark,
  ScrollText,
  Leaf,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeritageOrnament } from "@/components/common/HeritageOrnament";
import { HeritageRegionsExplorer } from "@/features/heritage/components/HeritageRegionsExplorer";
import {
  HERITAGE_METRICS,
  ROYAL_CHRONICLE,
  CRAFT_STAGES,
  CROWN_FIVE_GEMS,
  ETHICAL_PILLARS,
} from "@/features/heritage/data/heritage-content";

export const metadata: Metadata = {
  title: "Ceylon Gem Heritage (Ratnadipa) · 2,500 Years of Sri Lankan Craftsmanship | CGX",
  description:
    "Explore Sri Lanka's 2,500-year gem heritage — from Ratnapura's alluvial Illam pits and river-washed cane baskets to royal Ceylon Blue Sapphires, Padparadschas, and NGJA ethical provenance.",
};

export default function HeritagePage() {
  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* ═══════════════════ 1. CINEMATIC RATNADIPA HERO ═══════════════════ */}
      <section className="relative overflow-hidden bg-[#040F21] text-white">
        <div className="absolute inset-0">
          <Image
            src="/images/heritage/ratnapura-heritage.jpg"
            alt="Traditional Sri Lankan gem heritage in Ratnapura valley"
            fill
            priority
            className="object-cover object-center opacity-45"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#040F21]/80 via-[#040F21]/72 to-[#040F21]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.18),transparent_55%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 lg:px-8 lg:pt-28 lg:pb-24">
          <div className="max-w-3xl">
            {/* Bilingual Heritage Pill (tracking-normal strictly preserved on Sinhala text) */}
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#040F21]/70 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#E8CC6E]" />
              <span className="text-xs font-semibold tracking-normal text-[#F6E299]">
                රත්නදීප · ශ්‍රී ලංකා මැණික් උරුමය
              </span>
              <span className="h-3 w-px bg-white/25" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CBD9EE]">
                Ceylon Heritage
              </span>
            </div>

            <h1 className="cgx-heading-xl mt-6 text-white">
              <span className="block">Ratnadipa — 2,500 Years of</span>
              <span className="block bg-gradient-to-r from-[#FFF0B3] via-[#E8CC6E] to-[#CFE4FF] bg-clip-text text-transparent">
                Sri Lanka&apos;s Living Gem Legacy
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D8E5F7] sm:text-lg">
              Long before modern stock exchanges existed, the island of Ceylon was revered across
              Rome, Persia, China, and Europe as <strong className="text-white">Ratnadipa</strong>{" "}
              — the Island of Gems. Discover the geology, generational craftsmanship, and ethical
              artisanal mining traditions that make natural Sri Lankan gemstones priceless.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/marketplace">
                <Button
                  size="lg"
                  className="h-12 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-7 text-sm font-bold text-[#071B38] shadow-xl shadow-black/35 hover:opacity-95"
                >
                  <Gem className="h-4 w-4" />
                  Explore Certified Vault
                </Button>
              </Link>
              <Link href="#gem-regions">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 border-white/35 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur-md hover:border-[#D4AF37]/70 hover:bg-white/10 hover:text-white"
                >
                  <MapPin className="h-4 w-4 text-[#E8CC6E]" />
                  Explore Origin Map
                </Button>
              </Link>
            </div>
          </div>

          {/* 4 Sovereign Heritage Metrics Strip */}
          <div className="mt-14 grid gap-4 border-t border-white/12 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {HERITAGE_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md"
              >
                <p className="cgx-numeric text-3xl font-bold text-[#E8CC6E]">{metric.value}</p>
                <p className="mt-1.5 text-sm font-bold text-white">{metric.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#9BB2D1]">{metric.sublabel}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 2. EDITORIAL QUOTE & ROYAL PROVENANCE TIMELINE ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        {/* Historical Quote Feature */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B43A8]">
            <ScrollText className="h-4 w-4 text-[#D4AF37]" />
            Chronicle of Provenance
          </div>
          <h2 className="cgx-heading-lg mt-3 text-[#071B38]">
            From Ancient Maritime Kingdoms to Royal Treasuries
          </h2>
          <blockquote className="font-serif-luxury mt-6 text-xl italic leading-relaxed text-[#334766] sm:text-2xl">
            &ldquo;The island produces more beautiful and valuable rubies, sapphires, topazes, and
            amethysts than are found in any other part of the world.&rdquo;
          </blockquote>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#7A8BA6]">
            — Marco Polo, 1292 CE · The Travels of Marco Polo
          </p>
          <div className="mt-6 flex justify-center">
            <HeritageOrnament />
          </div>
        </div>

        {/* 6-Era Historical Chronicle Grid with Custom Museum Photography */}
        <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {ROYAL_CHRONICLE.map((item, idx) => (
            <article
              key={item.era}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-xl"
            >
              {/* 16:9 Museum Editorial Photograph Header */}
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#040F21]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/85 via-[#040F21]/20 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="cgx-numeric rounded-full border border-[#D4AF37]/45 bg-[#040F21]/85 px-3 py-1 text-[11px] font-bold text-[#F6E299] backdrop-blur-md">
                    {item.era}
                  </span>
                  <span className="cgx-numeric rounded-full bg-[#040F21]/70 px-2.5 py-0.5 text-[11px] font-bold text-white/80 backdrop-blur-md">
                    0{idx + 1}
                  </span>
                </div>

                <div className="absolute bottom-3 left-4 right-4">
                  <p className="text-[11px] font-medium tracking-normal text-[#E8CC6E] drop-shadow">
                    {item.sinhalaTitle}
                  </p>
                </div>
              </div>

              {/* Chronicle Narrative Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-serif-luxury text-xl font-bold leading-snug text-[#071B38] group-hover:text-[#0B43A8] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">{item.description}</p>
                </div>

                <div className="mt-6 border-t border-[#EDF1F7] pt-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B]">
                    <Landmark className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                    {item.artifactNote}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ═══════════════════ 3. INTERACTIVE SRI LANKA GEM BELTS EXPLORER ═══════════════════ */}
      <section id="gem-regions" className="border-y border-[#E2E8F2] bg-[#F1F5FA] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0B43A8]">
                Sacred Gemological Geography ·{" "}
                <span className="tracking-normal font-medium">මැණික් නිධි කලාප</span>
              </p>
              <h2 className="cgx-heading-lg mt-2 text-[#071B38]">
                Six Legendary Mining &amp; Cutting Hubs of Ceylon
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base">
                Nearly 90% of Sri Lanka&apos;s Precambrian bedrock is gem-bearing metamorphic rock.
                Click any historic hub on the island map below to inspect its alluvial{" "}
                <em>Illam</em> geology and signature treasures.
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B43A8] hover:text-[#2878DB] transition-colors"
            >
              Browse all Sri Lankan origins <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <HeritageRegionsExplorer />
        </div>
      </section>

      {/* ═══════════════════ 4. FROM ILLAM TO VAULT — 4-STAGE ARTISANAL CRAFT ═══════════════════ */}
      <section className="bg-[#040F21] py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CC6E]">
              Mine-to-Vault Craftsmanship ·{" "}
              <span className="tracking-normal font-medium text-[#F6E299]">
                ඉල්ලමේ සිට සුරක්ෂිතාගාරය දක්වා
              </span>
            </p>
            <h2 className="cgx-heading-lg mt-3 text-white">
              How Every Ceylon Gem Is Ethically Unearthed &amp; Perfected
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B8D5F5] sm:text-base">
              Sri Lanka preserves one of the world&apos;s most sustainable small-scale mining
              cultures — respecting the earth, rivers, and artisan families at every step.
            </p>
          </div>

          <div className="mt-16 space-y-12">
            {CRAFT_STAGES.map((stage, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={stage.step}
                  className="grid items-center gap-8 rounded-3xl border border-white/10 bg-[#071B38]/70 p-5 sm:p-8 lg:grid-cols-12"
                >
                  {/* Image Side */}
                  <div
                    className={`lg:col-span-6 ${reversed ? "lg:order-2" : "lg:order-1"}`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-black">
                      <Image
                        src={stage.image}
                        alt={stage.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 48vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/75 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 rounded-full border border-[#D4AF37]/45 bg-[#040F21]/80 px-3 py-1 text-[11px] font-bold text-[#F6E299] backdrop-blur-md">
                        {stage.badge}
                      </span>
                      <span className="cgx-numeric absolute bottom-3 right-4 text-4xl font-bold text-white/25">
                        {stage.step}
                      </span>
                    </div>
                  </div>

                  {/* Narrative Side */}
                  <div
                    className={`lg:col-span-6 space-y-4 ${
                      reversed ? "lg:order-1 lg:pr-4" : "lg:order-2 lg:pl-4"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="cgx-numeric rounded-md bg-[#D4AF37]/20 px-2.5 py-1 text-xs font-bold text-[#E8CC6E]">
                        STAGE {stage.step}
                      </span>
                      <span className="text-xs font-medium tracking-normal text-[#93C5FD]">
                        {stage.sinhala}
                      </span>
                    </div>
                    <h3 className="font-serif-luxury text-2xl font-bold text-white sm:text-3xl">
                      {stage.title}
                    </h3>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8CC6E]">
                      {stage.subtitle}
                    </p>
                    <p className="text-sm leading-relaxed text-[#CBD9EE] sm:text-[15px]">
                      {stage.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════ 5. THE CROWN FIVE — ICONIC CEYLON GEMSTONES ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0B43A8]">
              Signature Treasures of Ratnadipa
            </p>
            <h2 className="cgx-heading-lg mt-2 text-[#071B38]">
              The Crown Five Natural Ceylon Gemstones
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B43A8] hover:text-[#2878DB] transition-colors"
          >
            Inspect all 37 varieties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CROWN_FIVE_GEMS.map((gem, index) => (
            <Link
              key={gem.name}
              href={`/marketplace?q=${encodeURIComponent(gem.query)}`}
              className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F2] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60 hover:shadow-xl ${
                index === 0 ? "md:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <div
                className={`relative w-full overflow-hidden bg-[#040F21] ${
                  index === 0 ? "aspect-[16/8]" : "aspect-[16/10]"
                }`}
              >
                <Image
                  src={gem.image}
                  alt={gem.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes={index === 0 ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040F21]/90 via-[#040F21]/25 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="rounded-full border border-[#D4AF37]/45 bg-[#040F21]/80 px-3 py-1 text-[11px] font-semibold tracking-normal text-[#F6E299] backdrop-blur-sm">
                    {gem.sinhala}
                  </span>
                </div>
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-medium text-[#B8D5F5]">{gem.origin}</p>
                    <h3 className="font-serif-luxury text-xl font-bold text-white sm:text-2xl">
                      {gem.name}
                    </h3>
                  </div>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-[#071B38] transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B43A8]">
                    {gem.etymology}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">{gem.description}</p>
                </div>
                <div className="rounded-xl bg-[#F8F9FC] px-3.5 py-2.5 text-xs text-[#334766] border border-[#EDF1F7]">
                  <span className="font-bold text-[#071B38]">Optical Signature: </span>
                  {gem.opticalSignature}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════ 6. ETHICAL MINING, HAWAL TRADITION & NGJA PLEDGE ═══════════════════ */}
      <section className="border-t border-[#E2E8F2] bg-[#F8F9FC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#087A60]/30 bg-[#087A60]/10 px-3.5 py-1 text-xs font-bold text-[#087A60]">
                <Leaf className="h-3.5 w-3.5" />
                Ethical Provenance &amp; Fair Trade
              </div>
              <h2 className="cgx-heading-lg text-[#071B38]">
                Why Ceylon Gems Lead the World in Ethical Sourcing
              </h2>
              <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
                International jewelers and conscientious collectors increasingly demand proof that a
                gemstone uplifted local communities without harming the earth. Sri Lanka&apos;s
                centuries-old <strong>Hawal</strong> sharecropping tradition and strict{" "}
                <strong>NGJA</strong> legal governance deliver unmatched transparency.
              </p>

              <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#071B38] p-5 text-white shadow-lg">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  <ShieldCheck className="h-4 w-4 text-[#16C784]" />
                  CGX Verification Standard
                </div>
                <ul className="mt-3 space-y-2 text-xs text-[#CBD9EE]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16C784]" />
                    KYB-verified Sri Lankan licensed dealers &amp; exporters only
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16C784]" />
                    Independent GIA / GRS / Gübelin / SSEF / NGJA lab verification
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16C784]" />
                    Escrow-protected settlements &amp; insured global logistics
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
              {ETHICAL_PILLARS.map((pillar) => (
                <div
                  key={pillar.code}
                  className="rounded-2xl border border-[#E2E8F2] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="cgx-numeric text-xs font-bold text-[#0B43A8]">
                      PILLAR {pillar.code}
                    </span>
                    <Award className="h-4 w-4 text-[#D4AF37]" />
                  </div>
                  <h3 className="font-serif-luxury mt-3 text-lg font-bold text-[#071B38]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium tracking-normal text-[#087A60]">
                    {pillar.sinhala}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ 7. LUXURY COLLECTOR CLOSING CTA ═══════════════════ */}
      <section className="bg-[#040F21] py-20 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-semibold text-[#F6E299]">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            Connecting Ceylon Gems to the World
          </div>
          <h2 className="cgx-heading-lg mt-5 text-white">
            Own a Verified Piece of Sri Lanka&apos;s Living Heritage
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#B8D5F5] sm:text-base">
            Inspect certified natural gemstones directly from Ratnapura, Beruwala, and Elahera
            showrooms — or join a live dealer stream to examine stones in real time before you
            trade.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/marketplace">
              <Button
                size="lg"
                className="h-12 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-7 text-sm font-bold text-[#071B38] shadow-xl hover:opacity-95"
              >
                <Gem className="h-4 w-4" />
                Browse Marketplace Vault
              </Button>
            </Link>
            <Link href="/auctions">
              <Button
                size="lg"
                variant="outline"
                className="h-12 border-white/30 bg-white/5 px-6 text-sm font-semibold text-white hover:border-[#D4AF37]/70 hover:bg-white/10 hover:text-white"
              >
                <Radio className="h-4 w-4 text-[#EA3943]" />
                Watch Live Dealer Showrooms
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
