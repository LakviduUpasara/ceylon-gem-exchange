import { serve } from "@hono/node-server";
import { app } from "./app";
import { getBackendEnv } from "./config/env";

const env = getBackendEnv();

serve(
  {
    fetch: app.fetch,
    port: env.PORT,
  },
  (info) => {
    console.info(`[CGX Backend] Listening on http://localhost:${info.port}/api/v1/health`);
  }
);
