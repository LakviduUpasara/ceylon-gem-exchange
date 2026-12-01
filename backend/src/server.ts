import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { serve } from "@hono/node-server";

// Load backend/.env automatically in Node 22+ before reading config
const envFilePath = resolve(process.cwd(), ".env");
if (existsSync(envFilePath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envFilePath);
}

const [{ app }, { getBackendEnv }] = await Promise.all([
  import("./app"),
  import("./config/env"),
]);

const env = getBackendEnv();
const supabaseReady = Boolean(
  env.SUPABASE_URL && env.SUPABASE_ANON_KEY && env.SUPABASE_SERVICE_ROLE_KEY
);

serve(
  {
    fetch: app.fetch,
    port: env.PORT,
  },
  (info) => {
    console.info(`[CGX Backend] Listening on http://localhost:${info.port}/api/v1/health`);
    console.info(
      `[CGX Backend] Auth & DB Mode: ${
        supabaseReady ? "SUPABASE LIVE (PostgreSQL + Auth)" : "LOCAL DEV MODE (Add backend/.env for Supabase)"
      }`
    );
  }
);
