"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Globe, RefreshCw } from "lucide-react";
import { CURRENCY_CATALOG } from "@cgx/shared";
import { useCurrency } from "@/hooks/useCurrency";
import { cn } from "@/utils/cn";

export function CurrencySelector({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency, rates, activeRate, lkrRate, source, meta } = useCurrency();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const ratePreview =
    currency === "USD"
      ? `1 USD = Rs. ${lkrRate.toFixed(2)} LKR`
      : `1 USD = ${meta.symbol} ${activeRate.toFixed(2)} ${currency}`;

  return (
    <div ref={containerRef} className="relative">
      {/* Clean Single-Line Currency-Only Navbar Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Select display currency"
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white hover:border-[#D4AF37]/55 hover:bg-white/10 transition-all",
          compact && "h-10 w-full justify-between"
        )}
      >
        <span className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-[#E8CC6E]" />
          <span suppressHydrationWarning className="cgx-numeric font-bold tracking-wide text-white">
            {currency}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-[#B8D5F5] transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute z-50 mt-2 w-76 overflow-hidden rounded-xl border border-[#D4AF37]/30 bg-[#071B38] p-3 text-white shadow-2xl shadow-black/70",
            compact ? "left-0 right-0 w-full" : "right-0"
          )}
        >
          {/* Today's Live Exchange Rate Inside Dropdown */}
          <div className="rounded-lg border border-white/10 bg-[#040F21]/85 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#E8CC6E]">
                <span className="h-2 w-2 rounded-full bg-[#16C784]" />
                Today&apos;s Live Rate
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-[#8FA6C7]">
                <RefreshCw className="h-2.5 w-2.5" />
                {source === "live" ? "Live FX" : "Ref Rate"}
              </span>
            </div>
            <p className="mt-1 cgx-numeric text-xs font-bold text-[#16C784]">{ratePreview}</p>
          </div>

          {/* All 16 Global Gemstone-Trading Currencies */}
          <div className="mt-2.5 max-h-72 space-y-1 overflow-y-auto pr-1">
            {CURRENCY_CATALOG.map((opt) => {
              const selected = currency === opt.code;
              const optRate = rates[opt.code] ?? 1;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setCurrency(opt.code);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors",
                    selected
                      ? "border border-[#D4AF37]/45 bg-[#D4AF37]/15 text-white"
                      : "border border-transparent hover:bg-white/8 text-[#CBD9EE]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-7 w-10 shrink-0 items-center justify-center rounded-md bg-[#040F21] cgx-numeric text-[11px] font-bold text-[#E8CC6E]">
                      {opt.symbol}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {opt.code} · {opt.name}
                      </p>
                      <p className="truncate text-[10px] text-[#9BB2D1]">{opt.hub}</p>
                    </div>
                  </div>
                  <div className="ml-2 flex items-center gap-1.5 shrink-0">
                    {opt.code !== "USD" && (
                      <span className="cgx-numeric text-[10px] text-[#8FA6C7]">
                        {optRate >= 100 ? optRate.toFixed(1) : optRate.toFixed(2)}
                      </span>
                    )}
                    {selected && <Check className="h-3.5 w-3.5 text-[#E8CC6E]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
