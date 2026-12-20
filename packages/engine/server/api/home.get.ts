import { createApi } from "../../shared/lib/api";
import { toEpisodeItems } from "../../shared/lib/api/episodes";
import { safeApi } from "../../shared/lib/api/safe";
import type { Site } from "../../shared/lib/api/catalog";
import { loadHomeCollections } from "../../shared/lib/collections/list";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const kind = site === "neoani" ? "anime" : "movie";
  const api = createApi(useRuntimeConfig(event).apiOrigin);

  const [recent, popular, schedule, collections] = await Promise.all([
    safeApi(api.catalog.lists("fresh", 18, site), []),
    safeApi(api.catalog.lists("popular", 18, site), []),
    safeApi(api.catalog.schedule(14, site), []),
    loadHomeCollections(api, site, kind),
  ]);

  return { recent, popular, episodes: toEpisodeItems(schedule), collections, genres: [] };
});
