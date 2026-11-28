# Authentication Architecture

- **Provider:** Supabase Auth (`@supabase/ssr` for Next.js App Router cookie-based sessions).
- **Session Refresh:** Handled in `src/proxy.ts` and `src/lib/supabase/server.ts`.
- **Bot Protection:** Cloudflare Turnstile tokens verified server-side on registration, login, and sensitive public submissions.
- **No Duplicate Auth:** CGX does not maintain a separate password or token authentication system.
