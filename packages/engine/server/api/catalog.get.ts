import { createApi } from "../../shared/lib/api";
import type { Site } from "../../shared/lib/api/catalog";
import type { CatalogKind } from "../../shared/lib/api/types";
import { text } from "../../shared/lib/text";

type SortKey = keyof typeof text.sorts;

const FEEDS: Record<SortKey, "popular" | "top250" | "fresh"> = {
  popular: "popular",
  top_rating: "top250",
  created_at: "fresh",
};

export default defineEventHandler(async (event) => {
  const params = getQuery(event);
  const api = createApi(useRuntimeConfig(event).apiOrigin);

  const site: Site = params.site === "neowatch" ? "neowatch" : "neoani";
  const rawSort = typeof params.sort === "string" ? params.sort : "popular";
  const sort: SortKey = rawSort in FEEDS ? (rawSort as SortKey) : "popular";
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Math.min(Math.max(Number(params.limit) || 60, 1), 60);

  const list = (key: string): string[] => {
    const value = params[key];
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string" && item !== "");
    return typeof value === "string" && value !== "" ? [value] : [];
  };
  const first = (key: string): string | undefined => list(key)[0];
  const year = (key: string): number | undefined => {
    const value = Number(first(key));
    return Number.isFinite(value) && value > 0 ? value : undefined;
  };

  const genres = list("genre");
  const tags = list("tag");
  const countries = list("country");
  const yearFrom = year("yearFrom");
  const yearTo = year("yearTo");
  const ageRating = first("ageRating");
  const status = first("status");
  const format = first("format");
  const kind = first("kind");
  const q = typeof params.q === "string" ? params.q : "";
  const searching = q !== "" || tags.length > 0 || countries.length > 0;
  // Episode badges belong to the updates rail, not to catalog cards.
  const withoutBadge = <T extends { badge?: string | undefined }>(items: T[]): T[] =>
    items.map((item) => ({ ...item, badge: undefined }));

  try {
    if (searching) {
      const found = await api.catalog.search(q, page, {
        site,
        ...(genres.length > 0 ? { genres } : {}),
        ...(tags.length > 0 ? { tags } : {}),
        ...(countries.length > 0 ? { countries } : {}),
        ...(yearFrom !== undefined ? { yearFrom } : {}),
        ...(yearTo !== undefined ? { yearTo } : {}),
        ...(kind !== undefined ? { kind } : {}),
        ...(ageRating !== undefined ? { ageRating } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(format !== undefined ? { format } : {}),
      });
      return { items: withoutBadge(found.items), hasMore: found.hasMore, page, sort };
    }

    const browse = await api.catalog.browse({
      sort: FEEDS[sort],
      page,
      limit,
      site,
      ...(genres.length > 0 ? { genres } : {}),
      ...(yearFrom !== undefined ? { yearFrom } : {}),
      ...(yearTo !== undefined ? { yearTo } : {}),
      ...(kind !== undefined ? { kind: kind as CatalogKind } : {}),
      ...(ageRating !== undefined ? { ageRating } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(format !== undefined ? { format } : {}),
    });
    return { items: withoutBadge(browse.items), hasMore: browse.hasMore, page, sort };
  } catch {
    throw createError({ statusCode: 502, statusMessage: "Catalog request failed" });
  }
});
