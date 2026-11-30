import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/header/PublicHeader";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#040F21]">
      <PublicHeader />

      <div className="grid flex-1 lg:grid-cols-2 min-h-[calc(100vh-5rem)]">
        {/* Left Luxury Editorial Panel — Vertically Balanced */}
        <div className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden px-12 py-10 text-white">
          <Image
            src="/images/hero/ceylon-sapphire-hero.jpg"
            alt="Ceylon Royal Blue Sapphire"
            fill
            priority
            className="object-cover opacity-50"
            sizes="50vw"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#040F21]/90 via-[#071B38]/75 to-[#0B43A8]/55" />

          <div className="relative z-10 max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#040F21]/65 px-3.5 py-1 text-[#E8CC6E] backdrop-blur">
              <span className="text-[13px] font-medium tracking-normal">රත්න ද්වීපය</span>
              <span className="text-[#D4AF37]/50">·</span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                Sri Lanka
              </span>
            </p>
            <h2 className="font-serif-luxury mt-5 text-4xl font-semibold leading-tight text-white">
              Connecting Ceylon Gems to the World.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#CBD9EE]">
              Join verified Sri Lankan gemstone exporters and international collectors on a secure,
              transparent, and atomic physical trading exchange.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#040F21]/55 px-4 py-2 text-xs text-[#B8D5F5] backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-[#16C784]" />
              Protected by Supabase Auth &amp; Multi-Tenant Workspace Security
            </div>
          </div>

          <p className="absolute bottom-6 left-12 z-10 text-xs text-[#8FA6C7]">
            © 2026 CGX – Ceylon Gem Exchange · Developed by FUTUREYS
          </p>
        </div>

        {/* Right Auth Form Container — Clean Centered Fit */}
        <div className="flex flex-col items-center justify-center bg-[#F8FAFD] px-5 py-6 sm:px-8">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F2] bg-white px-7 py-6 shadow-lg">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
