import type { PosterItem } from "../../poster-item";
import type { ApiClient } from "../client";
import { query } from "../client";
import { FEED_TTL_MS } from "./constants";
import { toPosterItem } from "./mappers";
import type {
  CollectionList,
  CollectionPage,
  FeedItem,
  MovieCollectionWire,
} from "./types";

export function createCollectionsApi(client: ApiClient) {
  return {
    async collections(offset = 0, limit = 24, site?: string): Promise<CollectionList> {
      const data = await client.get<CollectionList>(
        `/api/v1/catalog/collections${query({ offset, limit, safe: 1, ...(site ? { site } : {}) })}`,
        { ttlMs: 600_000 },
      );
      return data;
    },
    async collection(idOrKey: string | number): Promise<CollectionPage | null> {
      return client
        .get<CollectionPage>(`/api/v1/catalog/collections/${encodeURIComponent(idOrKey)}`, {
          ttlMs: 600_000,
        })
        .catch(() => null);
    },
    async movieCollections(site?: string): Promise<MovieCollectionWire[]> {
      const page = await client.get<{ items: MovieCollectionWire[] }>(
        `/api/v1/catalog/collections/movies${site ? query({ site }) : ""}`,
        { ttlMs: FEED_TTL_MS },
      );
      return page.items;
    },
    async movieCollection(key: string): Promise<{
      collection: MovieCollectionWire;
      items: PosterItem[];
    } | null> {
      const page = await client
        .get<{ collection: MovieCollectionWire; items: FeedItem[] }>(
          `/api/v1/catalog/collections/movies/${encodeURIComponent(key)}`,
          { ttlMs: FEED_TTL_MS },
        )
        .catch(() => null);
      if (page === null) return null;
      return { collection: page.collection, items: page.items.map(toPosterItem) };
    },
  };
}
