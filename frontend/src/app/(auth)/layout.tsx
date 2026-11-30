import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CgxLogo } from "@/components/common/CgxLogo";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#040F21]">
      {/* Left Luxury Editorial Panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 text-white">
        <Image
          src="/images/hero/ceylon-sapphire-hero.jpg"
          alt="Ceylon Royal Blue Sapphire"
          fill
          priority
          className="object-cover opacity-50"
          sizes="50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#040F21]/90 via-[#071B38]/75 to-[#0B43A8]/55" />

        <Link href="/" className="relative z-10 inline-block w-fit">
          <CgxLogo variant="navbar" />
        </Link>

        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E8CC6E]">
            රත්න ද්වීපය · Sri Lanka
          </p>
          <h2 className="font-serif-luxury mt-3 text-4xl font-semibold leading-tight text-white">
            Connecting Ceylon Gems to the World.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#CBD9EE]">
            Join verified Sri Lankan gemstone exporters and international collectors on a secure,
            transparent, and atomic physical trading exchange.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-[#B8D5F5] backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-[#16C784]" />
            Protected by Supabase Auth &amp; Multi-Tenant Workspace Security
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#8FA6C7]">
          © 2026 CGX – Ceylon Gem Exchange · Developed by FUTUREYS
        </p>
      </div>

      {/* Right Auth Form Container */}
      <div className="flex flex-col items-center justify-center bg-[#F8FAFD] px-6 py-12">
        <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
          <CgxLogo variant="emblem" className="h-10 w-10" />
          <span className="font-serif-luxury text-lg font-bold text-[#071B38]">
            Ceylon Gem Exchange
          </span>
        </Link>

        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F2] bg-white p-8 shadow-lg">
          {children}
        </div>
      </div>
    </div>
  );
}
