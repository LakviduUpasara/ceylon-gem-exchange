import { describe, it, expect, vi, afterEach } from "vitest";
import { apiFetch } from "@/lib/api/client";

describe("Frontend API client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("calls the separated backend base URL with JSON and Bearer headers", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          data: { status: "healthy" },
          message: "OK",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await apiFetch<{ status: string }>("/health", {
      accessToken: "test-jwt-token",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:4000/api/v1/health",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: "Bearer test-jwt-token",
        }),
      })
    );
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.status).toBe("healthy");
    }
  });
});
