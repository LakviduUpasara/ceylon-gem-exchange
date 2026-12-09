"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Radio, Eye, Store, ArrowRight } from "lucide-react";
import type { SellerLiveBroadcastState } from "@cgx/shared";
import { apiGetPublicSellerListings } from "@/features/seller/api/seller.api";

export function ActiveSellerBroadcastsBanner() {
  const [broadcasts, setBroadcasts] = useState<SellerLiveBroadcastState[]>([]);

  useEffect(() => {
    let cancelled = false;
    apiGetPublicSellerListings()
      .then(({ liveBroadcasts }) => {
        if (!cancelled) setBroadcasts(liveBroadcasts);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (broadcasts.length === 0) return null;

  return (
    <div className="mb-8 space-y-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8CC6E]">
        Live Seller Studio Broadcasts Active Right Now
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {broadcasts.map((session) => (
          <div
            key={session.businessId}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EA3943]/45 bg-gradient-to-r from-[#040F21] to-[#1A132F] p-5 shadow-lg sm:flex-row sm:items-center"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EA3943] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  LIVE NOW
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-[#CBD9EE]">
                  <Eye className="h-3.5 w-3.5 text-[#E8CC6E]" />
                  {session.viewerCount} viewers
                </span>
              </div>
              <h2 className="font-serif-luxury text-lg font-bold text-white">{session.title}</h2>
              <p className="inline-flex items-center gap-1.5 text-xs text-[#B8D5F5]">
                <Store className="h-3.5 w-3.5 text-[#16C784]" />
                {session.dealerName} · Host: {session.hostName}
              </p>
            </div>

            <Link
              href={
                session.activeListingId
                  ? `/marketplace/${session.activeListingId}`
                  : `/dealers/${session.dealerSlug}`
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] px-4 py-2.5 text-xs font-bold text-[#071B38] hover:opacity-95"
            >
              <Radio className="h-3.5 w-3.5" />
              Inspect Live Lot
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
