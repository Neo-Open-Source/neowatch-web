export function useSites() {
  const site = useSite();
  const config = useRuntimeConfig();
  const origins = config.public.sites as Record<"neoani" | "neowatch", string>;
  const sites = [
    { id: "neoani" as const, title: "NeoAni", origin: origins.neoani },
    { id: "neowatch" as const, title: "NeoWatch", origin: origins.neowatch },
  ];
  const current = site.apiSite;
  const active = sites.find((item) => item.id === current) ?? sites[0]!;
  return { sites, current, active };
}
