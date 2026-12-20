import { createApi } from "../../shared/lib/api";
import type { Site } from "../../shared/lib/api/catalog";
import { toEpisodeItems } from "../../shared/lib/api/episodes";
import { safeApi } from "../../shared/lib/api/safe";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const api = createApi(useRuntimeConfig(event).apiOrigin);

  const schedule = await safeApi(api.catalog.schedule(30, site), []);

  return { episodes: toEpisodeItems(schedule) };
});
