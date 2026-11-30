"use client";

import { useCurrency } from "@/hooks/useCurrency";
import { cn } from "@/utils/cn";

interface PriceDisplayProps {
  amountUsd: number;
  showSecondary?: boolean;
  className?: string;
  secondaryClassName?: string;
}

export function PriceDisplay({
  amountUsd,
  showSecondary = false,
  className,
  secondaryClassName,
}: PriceDisplayProps) {
  const { formatPrice, formatSecondary } = useCurrency();

  return (
    <div className="inline-flex flex-col">
      <span suppressHydrationWarning className={cn("cgx-numeric font-bold", className)}>
        {formatPrice(amountUsd)}
      </span>
      {showSecondary && (
        <span
          suppressHydrationWarning
          className={cn("cgx-numeric text-[11px] font-medium opacity-75", secondaryClassName)}
        >
          ≈ {formatSecondary(amountUsd)}
        </span>
      )}
    </div>
  );
}
