const FALLBACK_API_ORIGIN = "https://api.neome.uk";

function trim(value: string): string {
  return value.replace(/\/+$/, "");
}

export function apiOrigin(): string {
  const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
  const value = env.PUBLIC_API_ORIGIN;
  return typeof value === "string" && value.trim() !== ""
    ? trim(value.trim())
    : FALLBACK_API_ORIGIN;
}
