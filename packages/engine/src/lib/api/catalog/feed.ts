import type { PosterItem } from "../../poster-item";
import type { ApiClient } from "../client";
import { query } from "../client";
import type { BrowsePage, BrowseParams } from "../types";
import { FEED_TTL_MS } from "./constants";
import { toPosterItem } from "./mappers";
import type { FacetsWire, FeedItem, ListSort, Site } from "./types";

type ListWire = { feed: string; page: number; total: number; items: FeedItem[] };

export function createFeedApi(client: ApiClient) {
  return {
    async browse(params: BrowseParams = {}): Promise<BrowsePage> {
      const path = `/api/v1/catalog/browse${query({
        sort: params.sort,
        page: params.page,
        limit: params.limit,
        site: params.site,
        kind: params.kind,
        yearFrom: params.yearFrom,
        yearTo: params.yearTo,
        genre: params.genres?.filter((value) => value !== "").join(","),
        format: params.format,
        ageRating: params.ageRating,
        status: params.status,
      })}`;
      const page = await client.get<Omit<BrowsePage, "items"> & { items: FeedItem[] }>(path, {
        ttlMs: FEED_TTL_MS,
      });
      return { ...page, items: page.items.map(toPosterItem) };
    },
    async facets(site: Site | "all" = "all"): Promise<FacetsWire> {
      return client.get<FacetsWire>(`/api/v1/catalog/facets${query({ site })}`, {
        ttlMs: FEED_TTL_MS,
      });
    },
    async lists(
      sort: ListSort,
      limit = 40,
      site: Site | "all" = "all",
      pageArg = 1,
    ): Promise<PosterItem[]> {
      const path = `/api/v1/catalog/lists/${sort}${query({ page: pageArg, limit, site })}`;
      const page = await client.get<ListWire>(path, { ttlMs: FEED_TTL_MS });
      return page.items.map(toPosterItem);
    },
  };
}
