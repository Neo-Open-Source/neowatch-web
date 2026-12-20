import { createApi } from "../../../shared/lib/api";
import type { Site } from "../../../shared/lib/api/catalog";

const empty = {
  ageRatings: [],
  formats: [],
  kinds: [],
  statuses: [],
  genres: [],
  tags: [],
  countries: [],
};

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const api = createApi(useRuntimeConfig(event).apiOrigin);
  return (await api.catalog.facets(site).catch(() => null)) ?? empty;
});
