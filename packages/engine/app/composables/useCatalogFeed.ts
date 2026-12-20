export function useCatalogFeed(limit: number) {
  const site = useSite();
  return useFetch("/api/catalog", {
    query: { site: site.apiSite, limit },
    key: `catalog-${site.id}-${limit}`,
  });
}
