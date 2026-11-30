import type { SupportedCurrency } from "../config/app.config";

export type DisplayCurrency = SupportedCurrency;

export interface CurrencyMeta {
  code: SupportedCurrency;
  name: string;
  symbol: string;
  hub: string;
}

export const CURRENCY_CATALOG: readonly CurrencyMeta[] = [
  { code: "USD", name: "US Dollar", symbol: "$", hub: "Global Standard · USA" },
  { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs.", hub: "Ratnapura & Colombo" },
  { code: "EUR", name: "Euro", symbol: "€", hub: "Antwerp · Paris · Europe" },
  { code: "GBP", name: "British Pound", symbol: "£", hub: "London · UK" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", hub: "Geneva · Zurich" },
  { code: "AED", name: "UAE Dirham", symbol: "AED", hub: "Dubai Gem Hub" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", hub: "Singapore" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", hub: "Tokyo · Japan" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", hub: "Hong Kong Gem Hub" },
  { code: "THB", name: "Thai Baht", symbol: "฿", hub: "Bangkok · Chanthaburi" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", hub: "Jaipur · Mumbai" },
  { code: "CNY", name: "Chinese Yuan", symbol: "CN¥", hub: "Shanghai · Beijing" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", hub: "Sydney · Melbourne" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", hub: "Toronto · Canada" },
  { code: "SAR", name: "Saudi Riyal", symbol: "SAR", hub: "Riyadh · Middle East" },
  { code: "QAR", name: "Qatari Riyal", symbol: "QAR", hub: "Doha · Qatar" },
] as const;

export interface ExchangeRatesData {
  base: "USD";
  rates: Record<SupportedCurrency, number>;
  updatedAt: string;
  source: "live" | "fallback";
}

export const FALLBACK_EXCHANGE_RATES: Record<SupportedCurrency, number> = {
  USD: 1,
  LKR: 300.0,
  EUR: 0.92,
  GBP: 0.79,
  CHF: 0.88,
  AED: 3.67,
  SGD: 1.34,
  JPY: 152.0,
  HKD: 7.78,
  CNY: 7.24,
  THB: 34.5,
  INR: 84.5,
  AUD: 1.53,
  CAD: 1.39,
  SAR: 3.75,
  QAR: 3.64,
};
