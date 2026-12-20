import type { ApiClient } from "../client";
import { query } from "../client";
import type { CatalogKind } from "../types";
import { SEARCH_PAGE_SIZE } from "./constants";
import type { CatalogFilters, CatalogSearchPage, Site } from "./types";

type SearchWireItem = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  rating: number | null;
  votes: number | null;
  genres: string[];
  site: Site;
  score: number;
};

type SearchWire = { q: string; page: number; total: number; items: SearchWireItem[] };

export function createSearchApi(client: ApiClient) {
  return {
    async search(q: string, page = 1, filters: CatalogFilters = {}): Promise<CatalogSearchPage> {
      const params = {
        q,
        page,
        limit: SEARCH_PAGE_SIZE,
        ...(filters.yearFrom !== undefined ? { yearFrom: filters.yearFrom } : {}),
        ...(filters.yearTo !== undefined ? { yearTo: filters.yearTo } : {}),
        ...(filters.genres !== undefined && filters.genres.length > 0
          ? { genres: filters.genres.join(",") }
          : {}),
        ...(filters.tags !== undefined && filters.tags.length > 0
          ? { tags: filters.tags.join(",") }
          : {}),
        ...(filters.countries !== undefined && filters.countries.length > 0
          ? { countries: filters.countries.join(",") }
          : {}),
        ...(filters.site !== undefined ? { site: filters.site } : {}),
        ...(filters.kind !== undefined ? { kind: filters.kind } : {}),
        ...(filters.ageRating !== undefined ? { ageRating: filters.ageRating } : {}),
        ...(filters.status !== undefined ? { status: filters.status } : {}),
        ...(filters.format !== undefined ? { format: filters.format } : {}),
      };
      const path = `/api/v1/catalog/search${query(params)}`;
      const data = await client.get<SearchWire>(path);
      return {
        page,
        hasMore: page * SEARCH_PAGE_SIZE < data.total,
        totalResults: data.total,
        items: data.items.map((item) => ({
          key: String(item.id),
          kind: item.kind,
          format: item.format,
          title: item.title,
          titleEnglish: null,
          titleOriginal: null,
          year: item.year,
          poster: item.poster,
          posterOriginal: item.posterOriginal,
          rating: item.rating ?? 0,
          genresRu: item.genres,
          ageRating: null,
          description: null,
          available: true,
          site: item.site,
        })),
      };
    },
  };
}
