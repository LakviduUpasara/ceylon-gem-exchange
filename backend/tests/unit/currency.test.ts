import { describe, it, expect, vi, afterEach } from "vitest";
import { app } from "@/app";

describe("GET /api/v1/currency/rates", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns USD and LKR exchange rates in standard API envelope", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: "success",
          time_last_update_utc: "Mon, 30 Nov 2026 00:00:01 +0000",
          rates: { USD: 1, LKR: 299.45, EUR: 0.91, GBP: 0.78 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await app.request("/api/v1/currency/rates");
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.base).toBe("USD");
    expect(json.data.rates.LKR).toBe(299.45);
    expect(json.data.source).toBe("live");
  });
});
