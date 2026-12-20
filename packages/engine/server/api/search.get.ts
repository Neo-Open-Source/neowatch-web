import { createApi } from "../../shared/lib/api";
import type { Site } from "../../shared/lib/api/catalog";

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const q = typeof params.q === "string" ? params.q.trim() : "";
  if (q.length < 2) return { items: [], hasMore: false, page: 1, totalResults: 0 };

  const api = createApi(useRuntimeConfig(event).apiOrigin);
  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const page = Math.max(Number(params.page) || 1, 1);

  const list = (key: string): string[] => {
    const value = params[key];
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string" && item !== "");
    return typeof value === "string" && value !== "" ? [value] : [];
  };
  const first = (key: string): string | undefined => list(key)[0];
  const number = (key: string): number | undefined => {
    const value = Number(first(key));
    return Number.isFinite(value) && value > 0 ? value : undefined;
  };

  const genres = list("genre");
  const tags = list("tag");
  const countries = list("country");
  const yearFrom = number("yearFrom");
  const yearTo = number("yearTo");
  const ageRating = first("ageRating");
  const status = first("status");
  const format = first("format");

  try {
    return await api.catalog.search(q, page, {
      site,
      ...(genres.length > 0 ? { genres } : {}),
      ...(tags.length > 0 ? { tags } : {}),
      ...(countries.length > 0 ? { countries } : {}),
      ...(yearFrom !== undefined ? { yearFrom } : {}),
      ...(yearTo !== undefined ? { yearTo } : {}),
      ...(ageRating !== undefined ? { ageRating } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(format !== undefined ? { format } : {}),
    });
  } catch {
    throw createError({ statusCode: 502, statusMessage: "Search request failed" });
  }
});
