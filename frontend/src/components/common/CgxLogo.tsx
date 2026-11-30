import Image from "next/image";
import { cn } from "@/utils/cn";

interface CgxLogoProps {
  variant?: "navbar" | "portal" | "full" | "emblem";
  subtitle?: string;
  className?: string;
}

export function CgxLogo({ variant = "navbar", subtitle, className }: CgxLogoProps) {
  if (variant === "full") {
    return (
      <div className={cn("relative", className)}>
        <Image
          src="/logos/cgx-logo-full.jpg"
          alt="CGX — Ceylon Gem Exchange Official Logo"
          width={280}
          height={210}
          className="h-auto w-full object-contain mix-blend-lighten [mask-image:radial-gradient(ellipse_78%_76%_at_50%_50%,black_62%,transparent_100%)]"
          priority
        />
      </div>
    );
  }

  if (variant === "emblem") {
    return (
      <Image
        src="/logos/cgx-emblem-wide.png"
        alt="CGX Emblem"
        width={96}
        height={68}
        className={cn("h-16 w-auto object-contain drop-shadow-md", className)}
      />
    );
  }

  const isNavbar = variant === "navbar";

  return (
    <div className={cn("flex items-center gap-3 shrink-0", className)}>
      {/* True transparent PNG emblem — zero box, zero border, zero rectangle seam */}
      <Image
        src="/logos/cgx-emblem-wide.png"
        alt="CGX Ceylon Gem Exchange Logo"
        width={isNavbar ? 88 : 66}
        height={isNavbar ? 62 : 47}
        priority
        className={cn(
          "shrink-0 object-contain drop-shadow-[0_2px_10px_rgba(40,120,219,0.35)] transition-transform duration-300 group-hover:scale-105",
          isNavbar ? "h-14 w-auto" : "h-11 w-auto"
        )}
      />

      <div className="min-w-0">
        <p
          className={cn(
            "font-serif-luxury font-bold tracking-wider bg-gradient-to-r from-[#E8CC6E] via-[#D4AF37] to-[#F6E299] bg-clip-text text-transparent leading-none",
            isNavbar ? "text-2xl" : "text-lg"
          )}
        >
          CGX
        </p>
        <p
          className={cn(
            "mt-1 truncate font-medium tracking-[0.16em] text-[#DCE6F5] uppercase",
            isNavbar ? "text-[10px]" : "text-[9px]"
          )}
        >
          {subtitle ?? "Ceylon Gem Exchange"}
        </p>
      </div>
    </div>
  );
}
