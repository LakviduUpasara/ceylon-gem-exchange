"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Radio,
  Eye,
  ZoomIn,
  AlertCircle,
  QrCode,
  Sparkles,
  Gavel,
  ExternalLink,
} from "lucide-react";
import type {
  SellerGemListing,
  SellerLiveBroadcastState,
  UserTradeRecord,
} from "@cgx/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { apiToggleSellerLive } from "@/features/seller/api/seller.api";

interface SellerLiveBroadcastDeskProps {
  accessToken: string;
  listings: SellerGemListing[];
  incomingTrades: UserTradeRecord[];
  liveSession: SellerLiveBroadcastState;
  onLiveSessionChange: (next: SellerLiveBroadcastState) => void;
}

export function SellerLiveBroadcastDesk({
  accessToken,
  listings,
  incomingTrades,
  liveSession,
  onLiveSessionChange,
}: SellerLiveBroadcastDeskProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [macroZoom, setMacroZoom] = useState<1 | 1.5 | 2.2>(1);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [broadcastTitle, setBroadcastTitle] = useState(liveSession.title);
  const [selectedListingId, setSelectedListingId] = useState<string>(
    liveSession.activeListingId ?? listings[0]?.id ?? ""
  );
  const [togglingLive, setTogglingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const activeGem =
    listings.find((l) => l.id === selectedListingId) ?? listings[0] ?? null;

  // Clean up webcam/mic tracks when component unmounts
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Your browser does not support camera capture here. Use Chrome/Edge on localhost or HTTPS."
      );
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setMicMuted(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Camera/microphone permission was denied or no webcam was detected.";
      setCameraError(
        `Camera preview unavailable (${msg}). You can still test Go Live using your verified studio gem photo.`
      );
      setCameraActive(false);
    }
  };

  const toggleMic = () => {
    if (!streamRef.current) return;
    const nextMuted = !micMuted;
    for (const track of streamRef.current.getAudioTracks()) {
      track.enabled = !nextMuted;
    }
    setMicMuted(nextMuted);
  };

  const handleToggleGoLive = async () => {
    setLiveError(null);
    setTogglingLive(true);
    try {
      const nextLive = !liveSession.isLive;
      const updated = await apiToggleSellerLive(
        {
          isLive: nextLive,
          title: broadcastTitle.trim() || liveSession.title,
          activeListingId: selectedListingId || null,
        },
        accessToken
      );
      onLiveSessionChange(updated);
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : "Could not update live broadcast status.");
    } finally {
      setTogglingLive(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* LEFT 8 COLS: Real Browser Camera Studio Preview + Controls */}
      <div className="space-y-4 lg:col-span-8">
        <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#040F21] text-white shadow-lg">
          {/* Top Broadcast Control Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#071B38] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  liveSession.isLive
                    ? "bg-[#EA3943] text-white"
                    : "border border-white/15 bg-white/5 text-[#CBD9EE]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    liveSession.isLive ? "animate-pulse bg-white" : "bg-[#64748B]"
                  }`}
                />
                {liveSession.isLive ? "ON AIR · LIVE" : "STUDIO STANDBY"}
              </span>
              {liveSession.isLive && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 cgx-numeric text-xs font-semibold text-[#E8CC6E]">
                  <Eye className="h-3.5 w-3.5" />
                  {liveSession.viewerCount} watching
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                disabled={togglingLive}
                onClick={() => void handleToggleGoLive()}
                className={
                  liveSession.isLive
                    ? "bg-[#EA3943] text-xs font-bold text-white hover:bg-[#C81E28]"
                    : "bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38] hover:opacity-95"
                }
              >
                <Radio className="h-3.5 w-3.5" />
                {togglingLive
                  ? "Updating..."
                  : liveSession.isLive
                    ? "End Live Broadcast"
                    : "Go Live on CGX Auctions"}
              </Button>
            </div>
          </div>

          {/* Real Video Stage (Live Webcam OR Gem Studio Fallback) */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
            <video
              ref={videoRef}
              muted
              playsInline
              style={{ transform: `scale(${macroZoom})` }}
              className={`h-full w-full object-cover transition-transform duration-300 ${
                cameraActive ? "block" : "hidden"
              }`}
            />

            {!cameraActive && (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                {activeGem ? (
                  <>
                    <Image
                      src={activeGem.image}
                      alt={activeGem.name}
                      fill
                      className="object-cover opacity-35"
                      sizes="(max-width: 1024px) 100vw, 66vw"
                    />
                    <div className="relative z-10 max-w-md space-y-3 rounded-2xl border border-white/15 bg-[#040F21]/80 p-5 backdrop-blur-md">
                      <Video className="mx-auto h-8 w-8 text-[#E8CC6E]" />
                      <h3 className="font-serif-luxury text-lg font-bold text-white">
                        Test Your Live Gem Inspection Camera
                      </h3>
                      <p className="text-xs leading-relaxed text-[#CBD9EE]">
                        Turn on your webcam or phone camera to inspect gemstones live under 5500K
                        daylight, use 2.2× macro zoom, and broadcast directly to CGX buyers.
                      </p>
                      <Button
                        type="button"
                        onClick={() => void startCamera()}
                        className="bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38]"
                      >
                        <Video className="h-4 w-4" />
                        Enable Camera &amp; Mic Preview
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="max-w-md space-y-3">
                    <Video className="mx-auto h-10 w-10 text-[#E8CC6E]" />
                    <p className="text-sm font-bold text-white">Camera Preview Off</p>
                    <p className="text-xs text-[#9BB4D8]">
                      Click below to test your webcam &amp; microphone directly inside CGX Seller
                      Studio.
                    </p>
                    <Button
                      type="button"
                      onClick={() => void startCamera()}
                      className="bg-gradient-to-r from-[#D4AF37] to-[#E8CC6E] text-xs font-bold text-[#071B38]"
                    >
                      <Video className="h-4 w-4" />
                      Enable Camera &amp; Mic Preview
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Live Overlay HUD: Active Gem Pin */}
            {activeGem && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
                <div className="rounded-xl border border-[#D4AF37]/40 bg-[#040F21]/80 px-3.5 py-2 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#D4AF37] px-1.5 py-0.5 text-[9px] font-extrabold text-[#071B38]">
                      NOW ON DESK
                    </span>
                    <span className="inline-flex items-center gap-1 cgx-numeric text-[10px] text-[#B8D5F5]">
                      <QrCode className="h-3 w-3 text-[#D4AF37]" />
                      {activeGem.passport}
                    </span>
                  </div>
                  <p className="font-serif-luxury mt-1 text-sm font-bold text-white">
                    {activeGem.name} · {activeGem.weight}
                  </p>
                </div>

                <div className="rounded-xl border border-white/15 bg-[#040F21]/80 px-3.5 py-2 text-right backdrop-blur-md">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-[#9BB4D8]">
                    Asking Price
                  </p>
                  <PriceDisplay amountUsd={activeGem.priceUsd} className="text-base text-[#E8CC6E]" />
                </div>
              </div>
            )}
          </div>

          {/* Bottom Camera, Mic & Macro Zoom Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#071B38] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => (cameraActive ? stopCamera() : void startCamera())}
                className="border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                {cameraActive ? (
                  <>
                    <VideoOff className="h-3.5 w-3.5 text-[#FF8A90]" />
                    Stop Camera
                  </>
                ) : (
                  <>
                    <Video className="h-3.5 w-3.5 text-[#16C784]" />
                    Start Camera
                  </>
                )}
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!cameraActive}
                onClick={toggleMic}
                className="border-white/20 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 hover:text-white disabled:opacity-40"
              >
                {micMuted ? (
                  <>
                    <MicOff className="h-3.5 w-3.5 text-[#FF8A90]" />
                    Unmute Mic
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5 text-[#16C784]" />
                    Mic Live
                  </>
                )}
              </Button>
            </div>

            {/* Macro Loupe Zoom Selector */}
            <div className="flex items-center gap-1.5 text-xs">
              <ZoomIn className="h-3.5 w-3.5 text-[#E8CC6E]" />
              <span className="text-[11px] text-[#9BB4D8]">Macro Zoom:</span>
              {([1, 1.5, 2.2] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setMacroZoom(z)}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                    macroZoom === z
                      ? "bg-[#D4AF37] text-[#071B38]"
                      : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {z}×
                </button>
              ))}
            </div>
          </div>
        </div>

        {cameraError && (
          <div className="flex items-start gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{cameraError}</span>
          </div>
        )}

        {liveError && (
          <div className="flex items-start gap-2 rounded-xl border border-[#EA3943]/35 bg-[#FEF2F2] px-4 py-3 text-xs text-[#B42318]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{liveError}</span>
          </div>
        )}
      </div>

      {/* RIGHT 4 COLS: Show Settings, Desk Lot Selector & Live Incoming Bids */}
      <div className="space-y-4 lg:col-span-4">
        <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-[#071B38]">Broadcast Desk Settings</h3>

          <div>
            <label
              htmlFor="seller-live-title"
              className="mb-1 block text-xs font-semibold text-[#475569]"
            >
              Live Show Title
            </label>
            <Input
              id="seller-live-title"
              type="text"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              placeholder="e.g. Ratnapura Unheated Blue Sapphire Showcase"
            />
          </div>

          <div>
            <label
              htmlFor="seller-live-lot"
              className="mb-1 block text-xs font-semibold text-[#475569]"
            >
              Pin Gemstone &ldquo;Now On Desk&rdquo;
            </label>
            {listings.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFD] p-3 text-xs text-[#64748B]">
                Publish a gemstone in <strong>My Gem Vault</strong> first to pin it on your live
                broadcast overlay.
              </p>
            ) : (
              <select
                id="seller-live-lot"
                value={selectedListingId}
                onChange={(e) => setSelectedListingId(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#071B38] focus:border-[#0B43A8] focus:outline-none"
              >
                {listings.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.passport} · {item.name} (${item.priceUsd.toLocaleString()})
                  </option>
                ))}
              </select>
            )}
          </div>

          {liveSession.isLive && (
            <Link
              href="/auctions"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#0B43A8]/30 bg-[#EFF6FF] py-2 text-xs font-bold text-[#0B43A8] hover:bg-[#DBEAFE] transition-colors"
            >
              View Live on CGX Auctions Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Live Incoming Bids & Offers Feed */}
        <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#071B38]">
              <Gavel className="h-4 w-4 text-[#D4AF37]" />
              Live Bids &amp; Offers ({incomingTrades.length})
            </h3>
            <Sparkles className="h-4 w-4 text-[#0B43A8]" />
          </div>

          {incomingTrades.length === 0 ? (
            <p className="rounded-xl bg-[#F8FAFD] p-3.5 text-xs text-[#64748B]">
              When buyers bid or send trade offers on your gems, they appear here immediately in
              real time.
            </p>
          ) : (
            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {incomingTrades.slice(0, 6).map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#071B38] truncate">{t.gemName}</span>
                    <span className="rounded-full bg-[#071B38] px-2 py-0.5 text-[9px] font-bold uppercase text-[#E8CC6E]">
                      {t.kind}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    <span className="text-[#64748B]">Status: {t.status}</span>
                    <PriceDisplay amountUsd={t.amountUsd} className="text-xs text-[#087A60]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
