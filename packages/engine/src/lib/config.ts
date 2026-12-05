import { env } from "cloudflare:workers";
import type { Site, SiteOrigins } from "./sites";

const FALLBACK_API_ORIGIN = "https://api.neome.uk";

// Captured once at module init so every prerendered page and the version
// endpoint share one id within a build, and the id changes between builds.
const BUILD_TIME = String(Date.now());

function trim(value: string): string {
  return value.replace(/\/+$/, "");
}

function binding(key: string): string | undefined {
  const runtime = (env as unknown as Record<string, unknown>)[key];
  if (typeof runtime === "string" && runtime.trim() !== "") return trim(runtime);
  const baked = (import.meta.env as Record<string, string | undefined>)[key];
  return typeof baked === "string" && baked.trim() !== "" ? trim(baked) : undefined;
}

function required(key: string): string {
  const value = binding(key);
  if (value === undefined) throw new Error(`${key} is not configured`);
  return value;
}

export function apiOrigin(): string {
  return binding("API_ORIGIN") ?? FALLBACK_API_ORIGIN;
}

export function siteOrigin(request: Request): string {
  return binding("PUBLIC_SITE_URL") ?? new URL(request.url).origin;
}

export function buildId(): string {
  return binding("BUILD_ID") ?? BUILD_TIME;
}

export function siteOrigins(): SiteOrigins {
  const origins: Record<Site, string> = {
    neoani: required("PUBLIC_NEOANI_ORIGIN"),
    neowatch: required("PUBLIC_NEOWATCH_ORIGIN"),
  };
  return origins;
}
