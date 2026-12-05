import { siteLinkOrigin, type Site, type SiteOrigins } from "../sites";
import { mediaUrl } from "../media-url";

export type { Site } from "../sites";

export function currentSite(): Site {
  return document.documentElement.dataset.module === "anime" ? "neoani" : "neowatch";
}

function origins(): SiteOrigins {
  const raw = document.documentElement.dataset.siteOrigins;
  if (raw === undefined) throw new Error("site origins are not configured");
  return JSON.parse(raw) as SiteOrigins;
}

export function mediaHref(
  site: Site,
  current: Site,
  key: string,
  ...titles: (string | null | undefined)[]
): string {
  const path = mediaUrl(key, ...titles);
  if (site === current) return path;
  return `${siteLinkOrigin(origins(), site)}${path}`;
}
