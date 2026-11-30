import type { ApiResponse } from "@cgx/shared";
import { getPublicEnv } from "@/config/env";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  accessToken?: string;
}

/**
 * Typed HTTP client for communicating with the separated CGX Backend API (`backend/`).
 */
export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { NEXT_PUBLIC_API_URL } = getPublicEnv();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${NEXT_PUBLIC_API_URL.replace(/\/$/, "")}${normalizedPath}`;

  const { body, accessToken, headers, ...rest } = options;

  const response = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  return (await response.json()) as ApiResponse<T>;
}
