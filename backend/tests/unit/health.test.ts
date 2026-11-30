import { describe, it, expect } from "vitest";
import { app } from "@/app";

describe("GET /api/v1/health", () => {
  it("returns 200 with standard API success envelope", async () => {
    const res = await app.request("/api/v1/health");
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.status).toBe("healthy");
    expect(json.data.service).toBe("CGX Backend API");
  });

  it("returns 404 JSON envelope for unknown routes", async () => {
    const res = await app.request("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    const json = await res.json();
    expect(json).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route /api/v1/does-not-exist not found",
      },
    });
  });
});
