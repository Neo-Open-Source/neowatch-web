import type { SiteConfig } from "../types/module";

export function useSite(): SiteConfig {
  return useAppConfig().site as SiteConfig;
}
