import { env } from "cloudflare:workers";

interface ServiceFetcher {
  fetch(input: string | URL | Request, init?: RequestInit): Promise<Response>;
}

/** Binding to the API worker. */
export function apiService(): ServiceFetcher | null {
  const candidate = (env as unknown as Record<string, unknown>).API;
  if (candidate === undefined || candidate === null) return null;
  const fetcher = candidate as ServiceFetcher;
  return typeof fetcher.fetch === "function" ? fetcher : null;
}
