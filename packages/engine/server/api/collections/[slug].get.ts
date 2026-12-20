import { createApi } from "../../../shared/lib/api";
import type { Site } from "../../../shared/lib/api/catalog";
import { loadCollectionPage } from "../../../shared/lib/collections/page";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const slug = getRouterParam(event, "slug") ?? "";
  const api = createApi(useRuntimeConfig(event).apiOrigin);

  const view = await loadCollectionPage(api, slug, site);
  if (!view.found) {
    throw createError({ statusCode: 404, statusMessage: "Collection not found" });
  }

  return { label: view.label, description: view.description, cards: view.cards };
});
