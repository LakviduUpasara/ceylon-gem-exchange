import { describe, it, expect } from "vitest";
import { apiSuccess, apiError } from "@/utils/api-response";

describe("api-response utilities", () => {
  it("returns standardized success envelope", async () => {
    const res = apiSuccess({ id: "gem-1" }, "Loaded", 200);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      success: true,
      data: { id: "gem-1" },
      message: "Loaded",
    });
  });

  it("returns standardized error envelope", async () => {
    const res = apiError("FORBIDDEN", "Insufficient permissions", 403);
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body).toEqual({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Insufficient permissions",
      },
    });
  });
});
