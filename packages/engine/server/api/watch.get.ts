import { createApi } from "../../shared/lib/api";
import { ApiError } from "../../shared/lib/api/client";
import { text } from "../../shared/lib/text";
import { loadWatchPage } from "../../shared/lib/watch/page";
import { VOICE_KEY } from "../../shared/lib/watch/voice";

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
    const page = await loadWatchPage(api, slug, search, getCookie(event, VOICE_KEY));
    if (page === null) {
      throw createError({ statusCode: 404, statusMessage: text.notFound.title });
    }
    return page;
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
