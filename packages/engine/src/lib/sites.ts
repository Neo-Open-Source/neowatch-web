import { text } from "./text";

export type Site = "neoani" | "neowatch";

export type SiteOrigins = Readonly<Record<Site, string>>;

export type SiteLink = {
  id: Site;
  title: string;
  origin: string;
};

const SITES: readonly Site[] = ["neoani", "neowatch"];

export function siteLinkOrigin(origins: SiteOrigins, site: Site): string {
  return origins[site];
}

export function siteLinks(origins: SiteOrigins, current: Site): readonly SiteLink[] {
  return SITES.map((site) => ({
    id: site,
    title: text.sites[site],
    origin: siteLinkOrigin(origins, site),
  }));
}
