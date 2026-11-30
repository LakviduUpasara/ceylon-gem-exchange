import { Hono } from "hono";
import {
  appConfig,
  FALLBACK_EXCHANGE_RATES,
  type ExchangeRatesData,
  type SupportedCurrency,
} from "@cgx/shared";
import { apiSuccess } from "@/core/http/response";

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
let cachedRates: { data: ExchangeRatesData; expiresAt: number } | null = null;

async function fetchLiveExchangeRates(): Promise<ExchangeRatesData> {
  if (cachedRates && cachedRates.expiresAt > Date.now()) {
    return cachedRates.data;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };

      if (json.result === "success" && json.rates) {
        const rates = { ...FALLBACK_EXCHANGE_RATES };
        for (const code of appConfig.supportedCurrencies) {
          const val = json.rates[code as SupportedCurrency];
          if (typeof val === "number" && Number.isFinite(val) && val > 0) {
            rates[code] = Number(val.toFixed(4));
          }
        }

        const data: ExchangeRatesData = {
          base: "USD",
          rates,
          updatedAt: json.time_last_update_utc ?? new Date().toISOString(),
          source: "live",
        };
        cachedRates = { data, expiresAt: Date.now() + CACHE_TTL_MS };
        return data;
      }
    }
  } catch {
    // Graceful fallback when offline or upstream FX service is unreachable
  }

  return {
    base: "USD",
    rates: { ...FALLBACK_EXCHANGE_RATES },
    updatedAt: new Date().toISOString(),
    source: "fallback",
  };
}

export const currencyRoutes = new Hono();

currencyRoutes.get("/rates", async (c) => {
  const data = await fetchLiveExchangeRates();
  return apiSuccess(c, data, "Exchange rates retrieved");
});
