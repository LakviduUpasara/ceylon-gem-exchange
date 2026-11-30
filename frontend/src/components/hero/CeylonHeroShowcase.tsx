"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import sriLankaMap from "@svg-maps/sri-lanka";
import { Button } from "@/components/ui/button";
import { Gem, Play, Sparkles, ShieldCheck, ArrowUpRight } from "lucide-react";

type SlideAlignment = "left" | "right" | "center";

interface CompanionAccent {
  badge: string;
  title: string;
  metric: string;
  metricLabel: string;
  ctaLabel: string;
  ctaHref: string;
}

interface BaseStorySlide {
  id: string;
  step: string;
  shortLabel: string;
  align: SlideAlignment;
  sinhalaTag: string;
  englishTag: string;
  headlineTop: string;
  headlineHighlight: string;
  description: string;
  accentHex: string;
  companion?: CompanionAccent;
}

type HeroStorySlide =
  | (BaseStorySlide & {
      kind: "map";
      bgImage: string;
    })
  | (BaseStorySlide & {
      kind: "photo";
      image: string;
      objectPosition?: string;
    });

const HERO_STORY_SLIDES: HeroStorySlide[] = [
  {
    id: "origin-map",
    kind: "map",
    step: "01",
    shortLabel: "Sri Lanka Origin",
    align: "left",
    sinhalaTag: "රත්න ද්වීපය",
    englishTag: "Sri Lanka Gem Exchange",
    headlineTop: "Where Ceylon's Finest",
    headlineHighlight: "Gems Meet the World",
    description:
      "Direct from Ratnapura's storied gem belts — Royal Blue Sapphires, Elahera Rubies, and collector stones backed by Digital Gem Passports.",
    bgImage: "/images/hero/hero-bg-luxury.jpg",
    accentHex: "#2878DB",
  },
  {
    id: "gem-mining",
    kind: "photo",
    step: "02",
    shortLabel: "Gem Washing",
    align: "right",
    sinhalaTag: "මැණික් පතල් හා දිය සේදීම",
    englishTag: "Ratnapura Heritage",
    headlineTop: "Born from Ratnapura's",
    headlineHighlight: "Sunlit Gem Streams",
    description:
      "Traditional bamboo wattiya washing uncovers unheated Ceylon sapphires, rubies, and spinels straight from Sri Lanka's river valleys.",
    image: "/images/hero/ratnapura-gem-washing.jpg",
    objectPosition: "object-[26%_center]",
    accentHex: "#16C784",
    companion: {
      badge: "Mine-to-Market Provenance",
      title: "Trade Directly with Sri Lankan Dealers",
      metric: "840+",
      metricLabel: "Verified Ratnapura & Colombo Exporters",
      ctaLabel: "Join as Buyer or Dealer",
      ctaHref: "/register",
    },
  },
  {
    id: "gem-trove",
    kind: "photo",
    step: "03",
    shortLabel: "Natural Gems",
    align: "center",
    sinhalaTag: "ලංකාවේ වටිනා මැණික්",
    englishTag: "Certified Ceylon Vault",
    headlineTop: "A Curated Vault of",
    headlineHighlight: "Certified Ceylon Gems",
    description:
      "Natural Blue Sapphires, sunset Padparadschas, Crimson Rubies, Alexandrites, and Honey Cat's Eyes verified for global trade.",
    image: "/images/hero/ceylon-gemstones-trove.jpg",
    objectPosition: "object-center",
    accentHex: "#D4AF37",
  },
  {
    id: "high-jewelry",
    kind: "photo",
    step: "04",
    shortLabel: "Fine Jewelry",
    align: "left",
    sinhalaTag: "වටිනා මැණික් ආභරණ",
    englishTag: "Ceylon High Jewelry",
    headlineTop: "Crafted into Timeless",
    headlineHighlight: "Ceylon High Jewelry",
    description:
      "From Ratnapura's rarest stones to museum-grade 18k gold & diamond masterpieces — bid live or trade directly with verified dealers.",
    image: "/images/hero/ceylon-high-jewelry.jpg",
    objectPosition: "object-[72%_center]",
    accentHex: "#E8CC6E",
    companion: {
      badge: "Collector Private Access",
      title: "Verified Digital Gem Passports",
      metric: "100%",
      metricLabel: "Lab-Certified Natural Provenance",
      ctaLabel: "Sign In to Trade",
      ctaHref: "/login",
    },
  },
];

const MAP_PINS = [
  {
    districtId: "matale",
    label: "Elahera",
    pinX: 230,
    pinY: 428,
    labelX: 382,
    labelY: 418,
    anchor: "start" as const,
    color: "#EA3943",
  },
  {
    districtId: "ratnapura",
    label: "Ratnapura",
    pinX: 178,
    pinY: 652,
    labelX: 70,
    labelY: 642,
    anchor: "end" as const,
    color: "#2878DB",
  },
  {
    districtId: "moneragala",
    label: "Okkampitiya",
    pinX: 318,
    pinY: 604,
    labelX: 416,
    labelY: 596,
    anchor: "start" as const,
    color: "#16C784",
  },
  {
    districtId: "galle",
    label: "Meetiyagoda",
    pinX: 118,
    pinY: 736,
    labelX: 54,
    labelY: 756,
    anchor: "end" as const,
    color: "#D4AF37",
  },
];

const SLIDE_DURATION_MS = 5500;

export function CeylonHeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_STORY_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeSlide = HERO_STORY_SLIDES[activeIndex];
  const isMapSlide = activeSlide.kind === "map";
  const backgroundSrc = isMapSlide ? activeSlide.bgImage : activeSlide.image;
  const bgPosition = isMapSlide ? "object-center" : (activeSlide.objectPosition ?? "object-center");

  // Adaptive dark scrim strictly behind the active text zone (leaving the hero subject bright & vivid!)
  const directionalScrimClass = isMapSlide
    ? "bg-gradient-to-r from-[#040F21]/95 via-[#040F21]/82 to-[#040F21]/55"
    : activeSlide.align === "left"
      ? "bg-gradient-to-r from-[#040F21]/92 via-[#040F21]/65 via-46% to-transparent"
      : activeSlide.align === "right"
        ? "bg-gradient-to-l from-[#040F21]/92 via-[#040F21]/65 via-46% to-transparent"
        : "bg-[radial-gradient(ellipse_68%_65%_at_50%_48%,rgba(4,15,33,0.86)_0%,rgba(4,15,33,0.58)_55%,rgba(4,15,33,0.18)_100%)]";

  // Luxury editorial typography rule: Left-positioned & Right-positioned blocks BOTH use crisp left-aligned text!
  const copyWrapperClass =
    activeSlide.align === "center"
      ? "lg:col-span-10 lg:col-start-2 flex flex-col items-center text-center"
      : activeSlide.align === "right"
        ? "lg:col-span-6 lg:col-start-7 lg:pl-6 flex flex-col items-start text-left"
        : isMapSlide
          ? "lg:col-span-6 lg:pl-8 xl:pl-12 flex flex-col items-start text-left"
          : "lg:col-span-6 lg:pl-8 flex flex-col items-start text-left";

  const copyMotionInitialX =
    activeSlide.align === "right" ? 28 : activeSlide.align === "left" ? -28 : 0;

  const isCentered = activeSlide.align === "center";

  return (
    <section
      className="relative min-h-[calc(100vh-5rem)] flex flex-col justify-between overflow-hidden bg-[#040F21]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full-Bleed Shifting Hero Background Photograph */}
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={`bg-${activeSlide.id}`}
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{ opacity: isMapSlide ? 0.32 : 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={backgroundSrc}
            alt={`${activeSlide.headlineTop} ${activeSlide.headlineHighlight}`}
            fill
            priority
            className={`object-cover ${bgPosition}`}
            sizes="100vw"
          />
        </motion.div>
      </AnimatePresence>

      {/* Adaptive Directional Text-Protection Overlay */}
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={`scrim-${activeSlide.align}-${isMapSlide ? "map" : "photo"}`}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className={`pointer-events-none absolute inset-0 ${directionalScrimClass}`}
        />
      </AnimatePresence>

      {/* Bottom & Top Subtle Framing Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040F21]/92 via-transparent via-28% to-[#040F21]/35"
      />

      {/* Main Content Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pt-8 pb-6 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-8 lg:grid-cols-12">
          {/* Opposite-Side Luxury Companion Accent on Right-Aligned Slide (Slide 02 — sits cleanly in upper-left misty area above the wattiya!) */}
          {!isMapSlide && activeSlide.align === "right" && activeSlide.companion && (
            <div className="hidden lg:flex lg:col-span-5 lg:self-start lg:pt-4 lg:pl-4">
              <motion.div
                key={`companion-left-${activeSlide.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="w-full max-w-[310px] rounded-2xl border border-white/15 bg-[#040F21]/55 p-5 backdrop-blur-xl shadow-2xl shadow-black/40"
              >
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16C784]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {activeSlide.companion.badge}
                </div>
                <p className="font-serif-luxury mt-2.5 text-lg font-semibold leading-snug text-white">
                  {activeSlide.companion.title}
                </p>
                <div className="mt-3 flex items-baseline gap-2.5 border-y border-white/10 py-3">
                  <span className="cgx-numeric text-2xl font-bold text-[#E8CC6E]">
                    {activeSlide.companion.metric}
                  </span>
                  <span className="text-xs leading-tight text-[#CBD9EE]">
                    {activeSlide.companion.metricLabel}
                  </span>
                </div>
                <div className="mt-3.5 flex items-center gap-2.5">
                  <Link href="/register" className="flex-1">
                    <Button
                      size="sm"
                      className="w-full bg-white/12 text-xs font-semibold text-white hover:bg-[#D4AF37] hover:text-[#071B38] transition-colors"
                    >
                      Join Exchange
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/25 bg-transparent text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white"
                    >
                      Sign In
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          )}

          {/* Dynamic Left / Right / Center Editorial Copy */}
          <div className={copyWrapperClass}>
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={`copy-${activeSlide.id}`}
                initial={{ opacity: 0, x: copyMotionInitialX, y: 12 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className={`relative max-w-xl ${
                  isCentered ? "flex flex-col items-center" : "flex flex-col items-start"
                }`}
              >
                {/* Soft Feathered Dark Halo Directly Under Text (No Hard Box!) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-full bg-[#040F21]/65 blur-3xl"
                />

                {/* Eyebrow Badge — Proper Sinhala script (tracking-normal) + crisp English uppercase */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#040F21]/80 px-4 py-1.5 backdrop-blur-md shadow-lg">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F6E299]" />
                  <span className="text-[13px] font-medium tracking-normal text-[#F6E299]">
                    {activeSlide.sinhalaTag}
                  </span>
                  <span className="text-[#D4AF37]/50">·</span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DCE6F5]">
                    {activeSlide.englishTag}
                  </span>
                </div>

                {/* Balanced 2-Line Luxury Editorial Headline */}
                <h1 className="cgx-heading-xl mt-5 text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.92)]">
                  <span className="block">{activeSlide.headlineTop}</span>
                  <span className="block bg-gradient-to-r from-[#FFF0B3] via-[#E8CC6E] to-[#CFE4FF] bg-clip-text text-transparent">
                    {activeSlide.headlineHighlight}
                  </span>
                </h1>

                {/* Crisp Editorial Description */}
                <p
                  className={`mt-4 max-w-lg text-[15px] leading-relaxed text-[#EBF2FC]/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)] sm:text-base ${
                    isCentered ? "text-center" : "text-left"
                  }`}
                >
                  {activeSlide.description}
                </p>

                {/* Primary CTAs */}
                <div
                  className={`mt-7 flex flex-wrap items-center gap-3.5 ${
                    isCentered ? "justify-center" : "justify-start"
                  }`}
                >
                  <Link href="/marketplace">
                    <Button
                      size="lg"
                      className="h-12 bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-7 text-sm font-bold tracking-wide text-[#071B38] shadow-xl shadow-black/45 hover:opacity-95"
                    >
                      <Gem className="h-4 w-4" />
                      Explore Vault
                    </Button>
                  </Link>
                  <Link href="/auctions">
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 border-white/40 bg-[#040F21]/60 px-6 text-sm font-semibold text-white backdrop-blur-md hover:border-[#D4AF37]/75 hover:bg-[#040F21]/85 hover:text-white"
                    >
                      <Play className="h-4 w-4 fill-current text-[#E8CC6E]" />
                      Enter Live Auctions
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Opposite-Side Luxury Companion Accent on Left-Aligned Photo Slide (Slide 04) */}
          {!isMapSlide && activeSlide.align === "left" && activeSlide.companion && (
            <div className="hidden lg:flex lg:col-span-5 lg:col-start-8 lg:justify-end lg:self-end lg:pb-4 lg:pr-4">
              <motion.div
                key={`companion-right-${activeSlide.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="w-full max-w-[310px] rounded-2xl border border-[#D4AF37]/30 bg-[#040F21]/60 p-5 backdrop-blur-xl shadow-2xl shadow-black/40"
              >
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8CC6E]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {activeSlide.companion.badge}
                </div>
                <p className="font-serif-luxury mt-2.5 text-lg font-semibold leading-snug text-white">
                  {activeSlide.companion.title}
                </p>
                <div className="mt-3 flex items-baseline gap-2.5 border-y border-white/10 py-3">
                  <span className="cgx-numeric text-2xl font-bold text-[#E8CC6E]">
                    {activeSlide.companion.metric}
                  </span>
                  <span className="text-xs leading-tight text-[#CBD9EE]">
                    {activeSlide.companion.metricLabel}
                  </span>
                </div>
                <div className="mt-3.5 flex items-center gap-2.5">
                  <Link href="/register" className="flex-1">
                    <Button
                      size="sm"
                      className="w-full bg-white/12 text-xs font-semibold text-white hover:bg-[#D4AF37] hover:text-[#071B38] transition-colors"
                    >
                      Join Exchange
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/25 bg-transparent text-xs font-medium text-white/90 hover:bg-white/10 hover:text-white"
                    >
                      Sign In
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>
          )}

          {/* Right Map Column — Rendered ONLY on Slide 01 (Sri Lanka Origin) */}
          {isMapSlide && (
            <div className="lg:col-span-6 lg:pr-6 flex items-center justify-center">
              <motion.div
                key="sri-lanka-map-stage"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.75, ease: "easeInOut" }}
                className="relative w-full max-w-[430px]"
              >
                <svg
                  viewBox="-115 0 700 815"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-auto w-full max-h-[440px] drop-shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
                  role="img"
                  aria-label="Real 25-district map of Sri Lanka highlighting Ratnapura Blue Sapphire Capital and gem fields"
                >
                  <defs>
                    <clipPath id="real-sri-lanka-clip">
                      {sriLankaMap.locations.map((loc) => (
                        <path key={`clip-${loc.id}`} d={loc.path} />
                      ))}
                    </clipPath>
                    <radialGradient id="ratnapuraSapphireFill" cx="50%" cy="50%" r="60%">
                      <stop offset="0%" stopColor="#2878DB" stopOpacity="0.72" />
                      <stop offset="100%" stopColor="#0B43A8" stopOpacity="0.4" />
                    </radialGradient>
                    <linearGradient id="islandDepthOverlay" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#040F21" stopOpacity="0.3" />
                      <stop offset="50%" stopColor="#040F21" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#040F21" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>

                  <g clipPath="url(#real-sri-lanka-clip)">
                    <rect x="0" y="0" width="450" height="793" fill="#071B38" />
                    <image
                      href="/images/gemstones/royal-blue-sapphire.jpg"
                      x="0"
                      y="0"
                      width="450"
                      height="793"
                      preserveAspectRatio="xMidYMid slice"
                    />
                    <rect x="0" y="0" width="450" height="793" fill="url(#islandDepthOverlay)" />
                  </g>

                  <g>
                    {sriLankaMap.locations.map((loc) => {
                      const isRatnapura = loc.id === "ratnapura";
                      return (
                        <path
                          key={loc.id}
                          d={loc.path}
                          fill={
                            isRatnapura
                              ? "url(#ratnapuraSapphireFill)"
                              : "rgba(4, 15, 33, 0.16)"
                          }
                          stroke={isRatnapura ? "#93C5FD" : "rgba(232, 204, 110, 0.48)"}
                          strokeWidth={isRatnapura ? 2.4 : 0.9}
                        >
                          <title>{loc.name} District</title>
                        </path>
                      );
                    })}
                  </g>

                  <g>
                    {MAP_PINS.map((pin) => {
                      const isRatnapura = pin.districtId === "ratnapura";
                      return (
                        <g key={pin.districtId}>
                          <line
                            x1={pin.pinX}
                            y1={pin.pinY}
                            x2={pin.anchor === "end" ? pin.labelX + 8 : pin.labelX - 8}
                            y2={pin.labelY - 4}
                            stroke={isRatnapura ? "#93C5FD" : "rgba(232,204,110,0.5)"}
                            strokeWidth={isRatnapura ? 1.6 : 1}
                            strokeDasharray={isRatnapura ? undefined : "3 3"}
                          />
                          <circle
                            cx={pin.pinX}
                            cy={pin.pinY}
                            r={isRatnapura ? 14 : 10}
                            fill={pin.color}
                            fillOpacity="0.3"
                          >
                            <animate
                              attributeName="r"
                              values={isRatnapura ? "10;24;10" : "8;16;8"}
                              dur="2.3s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.9;0.15;0.9"
                              dur="2.3s"
                              repeatCount="indefinite"
                            />
                          </circle>
                          <circle
                            cx={pin.pinX}
                            cy={pin.pinY}
                            r={isRatnapura ? 7.5 : 5.5}
                            fill={pin.color}
                            stroke="#FFFFFF"
                            strokeWidth={isRatnapura ? 2.4 : 1.5}
                          />
                          <text
                            x={pin.labelX}
                            y={pin.labelY}
                            textAnchor={pin.anchor}
                            style={{ paintOrder: "stroke" }}
                            stroke="#040F21"
                            strokeWidth="7"
                            strokeLinejoin="round"
                            className="select-none text-[22px] font-bold tracking-wide"
                            fill="#FFFFFF"
                          >
                            {pin.label}
                          </text>
                          {isRatnapura && (
                            <text
                              x={pin.labelX}
                              y={pin.labelY + 24}
                              textAnchor={pin.anchor}
                              style={{ paintOrder: "stroke" }}
                              stroke="#040F21"
                              strokeWidth="6"
                              strokeLinejoin="round"
                              className="select-none text-[16px] font-semibold"
                              fill="#93C5FD"
                            >
                              Blue Sapphire Capital
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                </svg>
              </motion.div>
            </div>
          )}
        </div>
      </div>

      {/* Anchored Bottom Story Bar */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-2xl grid-cols-4 gap-3 sm:gap-5">
          {HERO_STORY_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group text-left focus:outline-none"
              >
                <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: active ? "100%" : "0%",
                      backgroundColor: slide.accentHex,
                    }}
                  />
                </div>
                <p
                  className={`mt-2 text-[11px] font-medium drop-shadow transition-colors ${
                    active ? "text-white" : "text-white/65 group-hover:text-white"
                  }`}
                >
                  <span className="cgx-numeric mr-1 text-[#E8CC6E]">{slide.step}</span>
                  <span className="hidden sm:inline">{slide.shortLabel}</span>
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Gold Hairline */}
      <div className="cgx-gold-line absolute bottom-0 left-0 right-0 h-px w-full" />
    </section>
  );
}
