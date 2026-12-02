import type { PosterItem } from "../../poster-item";
import type { ApiClient } from "../client";
import { query } from "../client";
import { normalizeCard, type WireCard } from "../normalize";
import type { BrowsePage, BrowseParams } from "../types";
import { FEED_TTL_MS } from "./constants";
import { toPosterItem } from "./mappers";
import type { FacetsWire, FeedItem, ListSort, Site } from "./types";

type ListWire = { feed: string; page: number; total: number; items: FeedItem[] };

export function createFeedApi(client: ApiClient) {
  return {
    async browse(params: BrowseParams = {}): Promise<BrowsePage> {
      const path = `/api/v1/catalog/browse${query(params)}`;
      const page = await client.get<Omit<BrowsePage, "items"> & { items: WireCard[] }>(path, {
        ttlMs: FEED_TTL_MS,
      });
      return { ...page, items: page.items.map(normalizeCard) };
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
