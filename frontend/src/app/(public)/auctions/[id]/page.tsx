import { getLiveStreamById } from "@/features/live-streaming/data/live-streams";
import { LiveTradingRoom } from "@/features/live-streaming/components/LiveTradingRoom";

export default async function LiveAuctionRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stream = getLiveStreamById(id);

  return <LiveTradingRoom stream={stream} />;
}
