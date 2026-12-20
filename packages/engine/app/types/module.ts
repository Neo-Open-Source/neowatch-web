export interface SiteNavLink {
  href: string;
  label: string;
  icon?: string;
}

export interface SiteAccentLight {
  base: string;
  strong: string;
  on: string;
}

export interface SiteAccent {
  base: string;
  strong: string;
  on: string;
  textDark: string;
  textLight: string;
  light?: SiteAccentLight;
}

export type HomeBlock =
  | { type: "updates"; title: string; href: string; limit: number }
  | { type: "recent"; title: string; href: string; limit: number }
  | { type: "popular"; title: string; href: string; limit: number }
  | { type: "collections"; title: string; href: string; limit: number }
  | { type: "history"; title: string };

export interface SiteFeatures {
  account: boolean;
  settings: boolean;
  favorites: boolean;
  entries: boolean;
  watch: boolean;
  watchProgress: boolean;
  about: boolean;
  blog: boolean;
  privacy: boolean;
}

export interface SiteConfig {
  id: "anime" | "movies";
  apiSite: "neoani" | "neowatch";
  title: string;
  tagline: string;
  description: string;
  searchPlaceholder: string;
  accent: SiteAccent;
  nav: SiteNavLink[];
  home: HomeBlock[];
  features: SiteFeatures;
}
