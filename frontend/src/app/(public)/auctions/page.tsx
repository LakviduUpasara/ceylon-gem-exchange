import type { Metadata } from "next";
import { Radio } from "lucide-react";
import { LIVE_DEALER_STREAMS } from "@/features/live-streaming/data/live-streams";
import { LiveStreamCard } from "@/features/live-streaming/components/LiveStreamCard";
import { ActiveSellerBroadcastsBanner } from "@/features/live-streaming/components/ActiveSellerBroadcastsBanner";

export const metadata: Metadata = {
  title: "Live Video Auctions & Dealer Showrooms",
  description:
    "Watch verified Sri Lankan gemstone dealers live with audio, Q&A, real-time bidding, and direct trading.",
};

export default function LiveAuctionsDirectoryPage() {
  return (
    <div className="min-h-screen bg-[#071B38] text-white">
      <div className="border-b border-[#D4AF37]/20 bg-[#040F21]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EA3943]/45 bg-[#EA3943]/15 px-3.5 py-1">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#EA3943]" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF9AA0]">
              {LIVE_DEALER_STREAMS.length} Dealer Showrooms Live Now
            </span>
          </div>
          <h1 className="cgx-heading-lg mt-3 text-white">
            Live Gem Trading &amp; Video Auctions
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B8D5F5]">
            Join verified Sri Lankan dealer live streams — watch gems rotated under daylight, listen
            to the gemologist live, speak or ask questions in real time, and place instant bids or
            direct trade offers.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#16C784]">
            <Radio className="h-3.5 w-3.5" />
            Powered by LiveKit Low-Latency Video + Authoritative PostgreSQL Bidding
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ActiveSellerBroadcastsBanner />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {LIVE_DEALER_STREAMS.map((stream) => (
            <LiveStreamCard key={stream.id} stream={stream} />
          ))}
        </div>
      </div>
    </div>
  );
}
