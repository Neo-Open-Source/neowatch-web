import { createApi } from "../../shared/lib/api";
import { ApiError } from "../../shared/lib/api/client";
import { text } from "../../shared/lib/text";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const id = typeof params.id === "string" ? params.id : "";

  if (!/^\d+$/.test(id)) {
    throw createError({ statusCode: 404, statusMessage: text.notFound.title });
  }

  const api = createApi(useRuntimeConfig(event).apiOrigin);

  try {
    return await api.catalog.detail(id);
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
