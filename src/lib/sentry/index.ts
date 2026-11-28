/**
 * Sentry error monitoring configuration boundary.
 */
export const sentryConfig = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN ?? "",
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
};
