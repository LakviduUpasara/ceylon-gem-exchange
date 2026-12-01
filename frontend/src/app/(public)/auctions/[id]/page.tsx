import { Suspense } from "react";
import { getLiveStreamById } from "@/features/live-streaming/data/live-streams";
import { LiveTradingRoom } from "@/features/live-streaming/components/LiveTradingRoom";

async function LiveAuctionRoomResolver({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stream = getLiveStreamById(id);

  return <LiveTradingRoom stream={stream} />;
}

export default function LiveAuctionRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#040F21]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
        </div>
      }
    >
      <LiveAuctionRoomResolver params={params} />
    </Suspense>
  );
}
