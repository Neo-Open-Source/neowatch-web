import { createApi } from "../../../shared/lib/api";
import { ApiError } from "../../../shared/lib/api/client";
import { text } from "../../../shared/lib/text";
import { loadEpisodeWindow } from "../../../shared/lib/watch/page";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const slug = typeof params.slug === "string" ? params.slug : "";
  const search = new URLSearchParams();
  for (const key of ["season", "episode", "episodeFrom"]) {
    const value = params[key];
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first !== "") search.set(key, first);
  }

  const api = createApi(useRuntimeConfig(event).apiOrigin);

  try {
    const window = await loadEpisodeWindow(api, slug, search);
    if (window === null) {
      throw createError({ statusCode: 404, statusMessage: text.notFound.title });
    }
    return window;
  } catch (error) {
    if (error instanceof ApiError) {
      throw createError({
        statusCode: error.status === 404 ? 404 : 502,
        statusMessage: error.status === 404 ? text.notFound.title : text.states.loadFailed,
      });
    }
    throw error;
  }
});
