import type { CatalogKind } from "./lib/api/types";

export interface NavLink {
  href: string;
  label: string;
  icon?: string;
}

export interface AccentLight {
  base: string;
  strong: string;
  on: string;
}

export interface Accent {
  base: string;
  strong: string;
  on: string;
  textDark: string;
  textLight: string;
  light?: AccentLight;
}

export type HomeBlock =
  | { type: "updates"; title: string; href: string; limit: number }
  | { type: "recent"; title: string; href: string; limit: number }
  | { type: "popular"; title: string; href: string; limit: number }
  | { type: "collections"; title: string; href: string; limit: number }
  | { type: "history"; title: string };

export interface FeatureFlags {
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

export interface ModuleConfig {
  id: string;
  title: string;
  brand: string;
  tagline: string;
  description: string;
  searchPlaceholder: string;
  accent: Accent;
  kinds: CatalogKind[];
  nav: NavLink[];
  home: HomeBlock[];
  features: FeatureFlags;
}
