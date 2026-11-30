"use client";

import { create } from "zustand";
import {
  FALLBACK_EXCHANGE_RATES,
  type DisplayCurrency,
  type SupportedCurrency,
} from "@cgx/shared";

interface CurrencyState {
  currency: DisplayCurrency;
  rates: Record<SupportedCurrency, number>;
  source: "live" | "fallback";
  updatedAt: string | null;
  setCurrency: (currency: DisplayCurrency) => void;
  setLiveRates: (
    rates: Record<SupportedCurrency, number>,
    source: "live" | "fallback",
    updatedAt: string
  ) => void;
}

export const useCurrencyStore = create<CurrencyState>((set) => ({
  currency: "USD",
  rates: { ...FALLBACK_EXCHANGE_RATES },
  source: "fallback",
  updatedAt: null,
  setCurrency: (currency) => set({ currency }),
  setLiveRates: (rates, source, updatedAt) => set({ rates, source, updatedAt }),
}));
