import { describe, it, expect } from "vitest";
import { app } from "@/app";

describe("GET /api/v1/market-overview", () => {
  it("returns full market overview snapshot with Ceylon benchmarks, global origin comparisons, and country demand", async () => {
    const res = await app.request("/api/v1/market-overview");
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.source).toBe("live_api");
    expect(json.data.benchmarks.length).toBeGreaterThanOrEqual(8);
    expect(json.data.originComparisons.length).toBe(3);
    expect(json.data.countryDemands.length).toBeGreaterThanOrEqual(8);
  });

  it("filters global country demand by gemstone variety", async () => {
    const res = await app.request("/api/v1/market-overview/demand-by-country?variety=Padparadscha");
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.countries.length).toBeGreaterThan(0);
    for (const country of json.data.countries) {
      const hasPad = country.topVarieties.some((v: string) =>
        v.toLowerCase().includes("padparadscha")
      );
      expect(hasPad).toBe(true);
    }
  });
});
