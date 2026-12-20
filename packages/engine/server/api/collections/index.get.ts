import { createApi } from "../../../shared/lib/api";
import type { Site } from "../../../shared/lib/api/catalog";
import { loadCollectionsIndex } from "../../../shared/lib/collections/browse";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const offset = typeof params.offset === "string" ? params.offset : null;
  const api = createApi(useRuntimeConfig(event).apiOrigin);

  return await loadCollectionsIndex(api, site, offset);
});
