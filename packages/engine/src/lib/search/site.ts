import { configuredOrigin, type Site } from "../sites";
import { mediaUrl } from "../media-url";

export type { Site } from "../sites";

export function currentSite(): Site {
  return document.documentElement.dataset.module === "anime" ? "neoani" : "neowatch";
}

export function mediaHref(
  site: Site,
  current: Site,
  key: string,
  ...titles: (string | null | undefined)[]
): string {
  const path = mediaUrl(key, ...titles);
  if (site === current) return path;
  const origin = configuredOrigin(site);
  return origin === undefined ? path : `${origin}${path}`;
}
