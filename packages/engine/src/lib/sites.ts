import { text } from "./text";

export type Site = "neoani" | "neowatch";

export type SiteLink = {
  id: Site;
  title: string;
  origin: string;
};

const SITES: readonly Site[] = ["neoani", "neowatch"];
const SIBLING_PORT: Record<string, string> = {
  "4321": "4322",
  "4322": "4321",
  "4331": "4332",
  "4332": "4331",
};

export function configuredOrigin(site: Site): string | undefined {
  const env = import.meta.env as Record<string, string | undefined>;
  const key = site === "neoani" ? "PUBLIC_NEOANI_ORIGIN" : "PUBLIC_NEOWATCH_ORIGIN";
  const value = env[key];
  return typeof value === "string" && value.trim() !== "" ? value.replace(/\/+$/, "") : undefined;
}

export function siteLinks(request: URL, current: Site): readonly SiteLink[] {
  return SITES.map((site) => ({
    id: site,
    title: text.sites[site],
    origin: siteLinkOrigin(request, site, current),
  }));
}

export function siteLinkOrigin(request: URL, site: Site, current: Site): string {
  const configured = configuredOrigin(site);
  if (configured !== undefined) return configured;
  if (site === current) return request.origin;
  return siblingOrigin(request) ?? request.origin;
}

function siblingOrigin(request: URL): string | undefined {
  const port = SIBLING_PORT[request.port];
  return port === undefined ? undefined : `${request.protocol}//${request.hostname}:${port}`;
}
