import type { SiteConfig } from "./module";

declare module "nuxt/schema" {
  interface AppConfig {
    site: SiteConfig;
    iconPack: "mingcute" | "solar";
  }

  interface AppConfigInput {
    site?: Partial<SiteConfig>;
    iconPack?: "mingcute" | "solar";
  }
}

export {};
