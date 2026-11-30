import { Hono } from "hono";
import { apiSuccess } from "@/core/http/response";
import {
  getCountryDemandFiltered,
  getMarketOverviewSnapshot,
} from "@/modules/market-overview/market-overview.service";

export const marketOverviewRoutes = new Hono();

/**
 * GET /api/v1/market-overview
 * Returns live CGX market intelligence: benchmarks, Ceylon vs Global origin comparisons,
 * country-by-country gem demand, and exchange KPIs.
 */
marketOverviewRoutes.get("/", (c) => {
  const snapshot = getMarketOverviewSnapshot();
  return apiSuccess(c, snapshot, "Market overview retrieved");
});

/**
 * GET /api/v1/market-overview/demand-by-country?variety=Padparadscha
 * Returns current global country demand filtered optionally by gemstone variety.
 */
marketOverviewRoutes.get("/demand-by-country", (c) => {
  const variety = c.req.query("variety");
  const countries = getCountryDemandFiltered(variety);
  return apiSuccess(
    c,
    { variety: variety ?? "all", countries },
    "Global country gem demand retrieved"
  );
});
