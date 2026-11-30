"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import sriLankaMap from "@svg-maps/sri-lanka";
import { MapPin, Sparkles, Mountain, ArrowRight, Compass } from "lucide-react";
import {
  HERITAGE_GEM_REGIONS,
  type HeritageGemRegion,
} from "@/features/heritage/data/heritage-content";

interface MapCalloutConfig {
  labelX: number;
  labelY: number;
  elbowX?: number;
  elbowY?: number;
  anchor: "start" | "end";
  shortName: string;
}

const REGION_CALLOUTS: Record<string, MapCalloutConfig> = {
  beruwala: {
    elbowX: 66,
    elbowY: 566,
    labelX: 16,
    labelY: 566,
    anchor: "end",
    shortName: "Beruwala",
  },
  ratnapura: {
    elbowX: 132,
    elbowY: 682,
    labelX: 16,
    labelY: 682,
    anchor: "end",
    shortName: "Ratnapura",
  },
  meetiyagoda: {
    elbowX: 74,
    elbowY: 762,
    labelX: 16,
    labelY: 762,
    anchor: "end",
    shortName: "Meetiyagoda",
  },
  elahera: {
    elbowX: 376,
    elbowY: 412,
    labelX: 432,
    labelY: 412,
    anchor: "start",
    shortName: "Elahera",
  },
  okkampitiya: {
    elbowX: 388,
    elbowY: 564,
    labelX: 432,
    labelY: 564,
    anchor: "start",
    shortName: "Okkampitiya",
  },
  balangoda: {
    elbowX: 356,
    elbowY: 696,
    labelX: 432,
    labelY: 696,
    anchor: "start",
    shortName: "Balangoda",
  },
};

const DISTRICT_BASE_COLOR: Record<string, string> = {
  ratnapura: "#2878DB", // Royal Sapphire Blue
  matale: "#EA3943", // Elahera Crimson Ruby
  moneragala: "#16C784", // Okkampitiya Alexandrite Emerald
  kalutara: "#E8CC6E", // Beruwala Ceylon Gold
  galle: "#38BDF8", // Meetiyagoda Moonstone Sky
};

// Subtle alternating cartographic tones for non-gem-hub districts so Sri Lanka looks rich & dimensional
const NON_HUB_SHADES = ["#132D58", "#173668", "#11284F", "#1A3B70"];

export function HeritageRegionsExplorer() {
  const [selectedId, setSelectedId] = useState<string>(HERITAGE_GEM_REGIONS[0].id);

  const activeRegion: HeritageGemRegion =
    HERITAGE_GEM_REGIONS.find((r) => r.id === selectedId) ?? HERITAGE_GEM_REGIONS[0];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* LEFT 6 COLS: Full-Color Labeled Interactive 25-District Sri Lanka Gem Atlas */}
      <div className="lg:col-span-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-[#071B38] via-[#06152D] to-[#040F21] p-5 sm:p-6 shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#E8CC6E]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8CC6E]">
                Ceylon Gem Belts Atlas
              </span>
            </div>
            <span className="text-[11px] text-[#B8D5F5]">Click any colored hub or label</span>
          </div>

          <div className="relative mx-auto mt-3 w-full max-w-[540px]">
            <svg
              viewBox="-155 0 760 825"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-auto w-full drop-shadow-[0_14px_35px_rgba(0,0,0,0.6)]"
              role="img"
              aria-label="Color-coded 25-district map of Sri Lanka marking Ratnapura, Elahera, Balangoda, Okkampitiya, Meetiyagoda, and Beruwala gem regions"
            >
              <defs>
                <filter id="gemGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <radialGradient id="oceanAura" cx="50%" cy="55%" r="52%">
                  <stop offset="0%" stopColor="#2878DB" stopOpacity="0.18" />
                  <stop offset="65%" stopColor="#0B43A8" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#040F21" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft Sapphire Ocean Halo behind the Island */}
              <ellipse cx="225" cy="435" rx="255" ry="385" fill="url(#oceanAura)" />

              {/* 25 Real Districts — All Gem Belts Permanently Color-Coded */}
              <g>
                {sriLankaMap.locations.map((loc, idx) => {
                  const hubColor = DISTRICT_BASE_COLOR[loc.id];
                  const isActiveDistrict = loc.id === activeRegion.districtId;
                  const matchingRegion = HERITAGE_GEM_REGIONS.find((r) => r.districtId === loc.id);

                  const fill = hubColor
                    ? isActiveDistrict
                      ? `${hubColor}CC`
                      : `${hubColor}66`
                    : NON_HUB_SHADES[idx % NON_HUB_SHADES.length];

                  const stroke = hubColor
                    ? isActiveDistrict
                      ? "#FFFFFF"
                      : hubColor
                    : "rgba(212, 175, 55, 0.42)";

                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      aria-label={`${loc.name} District`}
                      onClick={() => {
                        if (matchingRegion) setSelectedId(matchingRegion.id);
                      }}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isActiveDistrict ? 3 : hubColor ? 1.7 : 0.9}
                      className={
                        matchingRegion
                          ? "cursor-pointer transition-all duration-300 hover:brightness-125"
                          : "transition-all duration-300"
                      }
                    />
                  );
                })}
              </g>

              {/* Callout Leader Lines, Interactive Pins & Stroked Map Labels */}
              <g>
                {HERITAGE_GEM_REGIONS.map((region) => {
                  const isSelected = region.id === activeRegion.id;
                  const callout = REGION_CALLOUTS[region.id];
                  if (!callout) return null;

                  const linePoints =
                    callout.elbowX !== undefined && callout.elbowY !== undefined
                      ? `${region.pinX},${region.pinY} ${callout.elbowX},${callout.elbowY} ${callout.labelX},${callout.labelY}`
                      : `${region.pinX},${region.pinY} ${callout.labelX},${callout.labelY}`;

                  const textX = callout.anchor === "end" ? callout.labelX - 10 : callout.labelX + 10;

                  return (
                    <g
                      key={region.id}
                      onClick={() => setSelectedId(region.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${region.name} (${region.sinhala})`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(region.id);
                        }
                      }}
                    >
                      {/* Clean Leader Line */}
                      <polyline
                        points={linePoints}
                        fill="none"
                        stroke={isSelected ? "#FFF4C2" : region.accentColor}
                        strokeWidth={isSelected ? "2.4" : "1.5"}
                        strokeDasharray={isSelected ? undefined : "4 3"}
                        opacity={isSelected ? "1" : "0.85"}
                      />

                      {/* End Dot on Leader Line */}
                      <circle
                        cx={callout.labelX}
                        cy={callout.labelY}
                        r={isSelected ? "4.5" : "3"}
                        fill={isSelected ? "#FFF4C2" : region.accentColor}
                      />

                      {/* Animated Glow Ring on Active Pin */}
                      {isSelected && (
                        <circle
                          cx={region.pinX}
                          cy={region.pinY}
                          r="24"
                          fill={region.accentColor}
                          opacity="0.34"
                          filter="url(#gemGlow)"
                          className="animate-pulse"
                        />
                      )}

                      {/* Gemstone Hub Marker Pin */}
                      <circle
                        cx={region.pinX}
                        cy={region.pinY}
                        r={isSelected ? "11.5" : "8.5"}
                        fill={region.accentColor}
                        stroke="#FFFFFF"
                        strokeWidth={isSelected ? "3" : "2"}
                      />
                      <circle
                        cx={region.pinX}
                        cy={region.pinY}
                        r={isSelected ? "4" : "2.8"}
                        fill="#040F21"
                      />

                      {/* Crisp Stroked English Hub Label */}
                      <text
                        x={textX}
                        y={callout.labelY - 3}
                        textAnchor={callout.anchor}
                        fill={isSelected ? "#FFF4C2" : "#FFFFFF"}
                        fontSize={isSelected ? "22" : "19"}
                        fontWeight="700"
                        letterSpacing="0.02em"
                        paintOrder="stroke"
                        stroke="#040F21"
                        strokeWidth="6"
                        strokeLinejoin="round"
                      >
                        {callout.shortName}
                      </text>

                      {/* Crisp Sinhala Subtitle Under Map Label */}
                      <text
                        x={textX}
                        y={callout.labelY + 20}
                        textAnchor={callout.anchor}
                        fill={isSelected ? "#E8CC6E" : "#B8D5F5"}
                        fontSize="15"
                        fontWeight="600"
                        paintOrder="stroke"
                        stroke="#040F21"
                        strokeWidth="5"
                        strokeLinejoin="round"
                      >
                        {region.sinhala.split("·")[0].trim()}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Color-Coded Hub Selector Pills */}
          <div className="mt-4 flex flex-wrap justify-center gap-2 border-t border-white/10 pt-4">
            {HERITAGE_GEM_REGIONS.map((region) => {
              const active = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedId(region.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-[#D4AF37] bg-[#D4AF37] text-[#071B38] shadow-md shadow-[#D4AF37]/25"
                      : "border-white/15 bg-white/5 text-[#CBD9EE] hover:border-[#D4AF37]/50 hover:text-white"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full ring-1 ring-white/40"
                    style={{ backgroundColor: region.accentColor }}
                  />
                  {region.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT 6 COLS: Selected Region Full Gemological Profile */}
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-3xl border border-[#E2E8F2] bg-white shadow-xl">
          {/* Header Visual Banner */}
          <div className="relative h-56 w-full overflow-hidden bg-[#040F21] sm:h-64">
            <Image
              src={activeRegion.image}
              alt={`${activeRegion.name} signature Ceylon gemstone`}
              fill
              className="object-cover transition-all duration-500"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#040F21] via-[#040F21]/55 to-transparent" />

            <div className="absolute top-4 left-5 right-5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#040F21]/80 px-3 py-1 text-xs font-semibold text-[#F6E299] backdrop-blur-md">
                <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span className="tracking-normal">{activeRegion.sinhala}</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#040F21]/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeRegion.accentColor }}
                />
                Active Gem Belt
              </span>
            </div>

            <div className="absolute bottom-5 left-6 right-6">
              <h3 className="font-serif-luxury text-3xl font-bold text-white sm:text-4xl">
                {activeRegion.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#E8CC6E]">{activeRegion.title}</p>
            </div>
          </div>

          {/* Region Details Body */}
          <div className="p-6 sm:p-8 space-y-6">
            <p className="text-[15px] leading-relaxed text-[#3B4E6B]">{activeRegion.story}</p>

            {/* Signature Varieties */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B43A8]">
                Signature Gemstones Found Here
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {activeRegion.signatureGems.map((gem) => (
                  <span
                    key={gem}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F2] bg-[#F8F9FC] px-3 py-1.5 text-xs font-semibold text-[#071B38]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {gem}
                  </span>
                ))}
              </div>
            </div>

            {/* Geological Profile */}
            <div className="rounded-2xl border border-[#E2E8F2] bg-[#F8F9FC] p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#071B38]">
                <Mountain className="h-4 w-4 text-[#0B43A8]" />
                Geological &amp; Alluvial Formation (Illam)
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
                {activeRegion.geology}
              </p>
            </div>

            {/* Footer Highlight & Direct Marketplace CTA */}
            <div className="flex flex-col gap-4 border-t border-[#E2E8F2] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold text-[#087A60] max-w-md">
                ✦ {activeRegion.highlightFact}
              </p>
              <Link
                href={`/marketplace?q=${encodeURIComponent(activeRegion.marketplaceQuery)}`}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#071B38] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0B43A8] transition-colors"
              >
                Explore {activeRegion.name} Stones
                <ArrowRight className="h-3.5 w-3.5 text-[#E8CC6E]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
