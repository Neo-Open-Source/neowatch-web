import { text } from "./text";

export type Site = "neoani" | "neowatch";

export type SiteLink = {
  id: Site;
  title: string;
  origin: string;
  initial: string;
  mark?: string | undefined;
  badge?: string | undefined;
};

const DEV_ORIGIN: Record<Site, string> = {
  neoani: "http://localhost:4321",
  neowatch: "http://localhost:4322",
};

export function configuredOrigin(site: Site): string | undefined {
  const env = import.meta.env as Record<string, string | undefined>;
  const key = site === "neoani" ? "PUBLIC_NEOANI_ORIGIN" : "PUBLIC_NEOWATCH_ORIGIN";
  const value = env[key];
  return typeof value === "string" && value.trim() !== "" ? value.replace(/\/+$/, "") : undefined;
}

export function siteOrigin(site: Site): string {
  return configuredOrigin(site) ?? DEV_ORIGIN[site];
}

export const sites: readonly SiteLink[] = [
  {
    id: "neoani",
    title: text.sites.neoani,
    origin: siteOrigin("neoani"),
    initial: "A",
    badge: text.sites.new,
  },
  { id: "neowatch", title: text.sites.neowatch, origin: siteOrigin("neowatch"), initial: "W" },
];
