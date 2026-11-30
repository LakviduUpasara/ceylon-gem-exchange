export const appConfig = {
  name: "CGX",
  fullName: "Ceylon Gem Exchange",
  developer: "FUTUREYS",
  tagline: "Connecting Ceylon Gems to the World.",
  apiVersion: "v1",
  defaultCurrency: "USD",
  supportedCurrencies: [
    "USD",
    "LKR",
    "EUR",
    "GBP",
    "CHF",
    "AED",
    "SGD",
    "JPY",
    "HKD",
    "CNY",
    "THB",
    "INR",
    "AUD",
    "CAD",
    "SAR",
    "QAR",
  ] as const,
  reservationDurationMinutes: 30,
  pagination: {
    defaultPageSize: 24,
    maxPageSize: 100,
  },
} as const;

export type SupportedCurrency = (typeof appConfig.supportedCurrencies)[number];
