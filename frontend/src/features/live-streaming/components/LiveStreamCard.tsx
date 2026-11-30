"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Volume2, Play, BadgeCheck, Star, Layers } from "lucide-react";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import type { LiveDealerStream } from "@/features/live-streaming/data/live-streams";

interface LiveStreamCardProps {
  stream: LiveDealerStream;
}

export function LiveStreamCard({ stream }: LiveStreamCardProps) {
  const activeLot = stream.lots[0];

  return (
    <Link
      href={`/auctions/${stream.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#040F21] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/55 hover:shadow-2xl hover:shadow-black/60"
    >
      {/* Live Video Stream Preview Area (FB / TikTok / YouTube Live Style) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
        <Image
          src={stream.coverImage}
          alt={`${stream.shopName} live gem stream`}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040F21] via-[#040F21]/15 to-[#040F21]/55" />

        {/* Top Live Overlay: Pulsing LIVE + Viewers + Audio Active */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EA3943] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              LIVE
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-1 cgx-numeric text-[11px] font-semibold text-white backdrop-blur-md">
              <Eye className="h-3 w-3 text-[#B8D5F5]" />
              {stream.viewers}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-[#16C784] backdrop-blur-md">
            <Volume2 className="h-3 w-3" />
            Audio On
          </span>
        </div>

        {/* Center Play Trigger on Hover */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-[#040F21]/65 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#D4AF37] group-hover:bg-[#D4AF37] group-hover:text-[#071B38]">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </div>
        </div>

        {/* Bottom On-Desk Gem Strip */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
          <span className="truncate rounded-md border border-[#D4AF37]/35 bg-[#040F21]/80 px-2.5 py-1 text-[11px] font-medium text-[#F6E299] backdrop-blur-md">
            On Desk: {activeLot.name} ({activeLot.weight})
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-black/65 px-2 py-1 text-[10px] font-medium text-[#CBD9EE] backdrop-blur-md">
            <Layers className="h-3 w-3 text-[#D4AF37]" />
            {stream.lotsCount} lots
          </span>
        </div>
      </div>

      {/* Dealer Channel Header + Live Bidding Footer */}
      <div className="flex flex-1 flex-col p-5">
        {/* Prominent Shop Logo/DP + Shop Name + Rating */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${stream.shopAvatarBg} text-xs font-bold tracking-wider text-[#F6E299] ring-2 ring-[#EA3943] ring-offset-2 ring-offset-[#040F21]`}
              >
                {stream.shopInitials}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#040F21]">
                <BadgeCheck className="h-3.5 w-3.5 fill-[#2878DB] text-white" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white group-hover:text-[#E8CC6E] transition-colors">
                {stream.shopName}
              </p>
              <p className="truncate text-[11px] text-[#8FA6C7]">{stream.location}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5">
            <Star className="h-3 w-3 fill-[#D4AF37] text-[#D4AF37]" />
            <span className="cgx-numeric text-[11px] font-bold text-white">
              {stream.shopRating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Live Show Title */}
        <h3 className="font-serif-luxury mt-3.5 line-clamp-2 text-base font-semibold leading-snug text-[#EEF4FC]">
          {stream.title}
        </h3>

        {/* Current Desk Bid + Join Live CTA */}
        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between border-t border-white/10 pt-3.5">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#8FA6C7]">
                Live Desk Bid
              </p>
              <PriceDisplay
                amountUsd={activeLot.currentBidUsd}
                showSecondary
                className="text-base text-[#E8CC6E]"
                secondaryClassName="text-[#9BB2D1]"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA3943]/15 border border-[#EA3943]/40 px-3 py-1.5 text-xs font-semibold text-[#FF9AA0] group-hover:bg-[#EA3943] group-hover:text-white transition-colors">
              Watch &amp; Trade
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
