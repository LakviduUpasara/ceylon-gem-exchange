"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  appConfig,
  CURRENCY_CATALOG,
  FALLBACK_EXCHANGE_RATES,
  type DisplayCurrency,
  type ExchangeRatesData,
  type SupportedCurrency,
} from "@cgx/shared";
import { apiFetch } from "@/lib/api/client";
import { useCurrencyStore } from "@/stores/currency.store";

async function fetchTodayRates(): Promise<ExchangeRatesData> {
  // 1. Prefer separated CGX Backend API (/api/v1/currency/rates)
  try {
    const res = await apiFetch<ExchangeRatesData>("/currency/rates");
    if (res.success && res.data.rates.LKR > 0) {
      return res.data;
    }
  } catch {
    // Fallback below when backend dev server isn't running locally
  }

  // 2. Direct live FX fallback for standalone frontend preview
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD");
    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };
      if (json.result === "success" && json.rates) {
        const merged = { ...FALLBACK_EXCHANGE_RATES };
        for (const code of appConfig.supportedCurrencies) {
          const val = json.rates[code];
          if (typeof val === "number" && Number.isFinite(val) && val > 0) {
            merged[code] = Number(val.toFixed(4));
          }
        }
        return {
          base: "USD",
          rates: merged,
          updatedAt: json.time_last_update_utc ?? new Date().toISOString(),
          source: "live",
        };
      }
    }
  } catch {
    // Final static fallback
  }

  return {
    base: "USD",
    rates: { ...FALLBACK_EXCHANGE_RATES },
    updatedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export function getCurrencyMeta(code: DisplayCurrency) {
  return CURRENCY_CATALOG.find((c) => c.code === code) ?? CURRENCY_CATALOG[0];
}

export function formatAmountInCurrency(
  amountUsd: number,
  currency: DisplayCurrency,
  rates: Record<SupportedCurrency, number>
): string {
  const rate = rates[currency] ?? 1;
  const converted = Math.round(amountUsd * rate);
  const meta = getCurrencyMeta(currency);
  const spaceAfter = meta.symbol.length > 1 && !meta.symbol.endsWith("$") && !meta.symbol.endsWith("¥");
  return `${meta.symbol}${spaceAfter ? " " : ""}${converted.toLocaleString("en-US")}`;
}

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function useCurrency() {
  const isHydrated = useIsHydrated();
  const { currency, rates, source, updatedAt, setCurrency, setLiveRates } = useCurrencyStore();

  const { data } = useQuery({
    queryKey: ["cgx-exchange-rates-all"],
    queryFn: fetchTodayRates,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });

  useEffect(() => {
    if (data?.rates) {
      setLiveRates(data.rates, data.source, data.updatedAt);
    }
  }, [data, setLiveRates]);

  // Keep SSR and initial client hydration 100% identical before applying persisted localStorage currency & live FX
  const effectiveCurrency: DisplayCurrency = isHydrated ? currency : "USD";
  const effectiveRates = isHydrated ? (data?.rates ?? rates) : FALLBACK_EXCHANGE_RATES;
  const effectiveSource = isHydrated ? (data?.source ?? source) : "fallback";
  const effectiveUpdatedAt = isHydrated ? (data?.updatedAt ?? updatedAt) : null;
  const activeRate = effectiveRates[effectiveCurrency] ?? 1;
  const lkrRate = effectiveRates.LKR ?? FALLBACK_EXCHANGE_RATES.LKR;

  // User's exact rule:
  // - If viewing in USD -> secondary small price shows LKR
  // - If viewing in ANY other currency (LKR, EUR, GBP, AED, THB, JPY...) -> secondary small price shows USD
  const secondaryCurrency: DisplayCurrency = effectiveCurrency === "USD" ? "LKR" : "USD";

  return {
    currency: effectiveCurrency,
    setCurrency,
    rates: effectiveRates,
    activeRate,
    lkrRate,
    source: effectiveSource,
    updatedAt: effectiveUpdatedAt,
    meta: getCurrencyMeta(effectiveCurrency),
    secondaryCurrency,
    formatPrice: (amountUsd: number) =>
      formatAmountInCurrency(amountUsd, effectiveCurrency, effectiveRates),
    formatSecondary: (amountUsd: number) =>
      formatAmountInCurrency(amountUsd, secondaryCurrency, effectiveRates),
    convertToUsd: (localAmount: number, inputCurrency: DisplayCurrency = effectiveCurrency) => {
      const r = effectiveRates[inputCurrency] ?? 1;
      return r > 0 ? localAmount / r : localAmount;
    },
    convertFromUsd: (usdAmount: number, targetCurrency: DisplayCurrency = effectiveCurrency) => {
      const r = effectiveRates[targetCurrency] ?? 1;
      return Math.round(usdAmount * r);
    },
  };
}
