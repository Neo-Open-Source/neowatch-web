import type { ApiClient } from "../client";
import { query } from "../client";
import { FEED_TTL_MS } from "./constants";
import type { FeedItem } from "./types";

export function createExternalApi(client: ApiClient) {
  return {
    async externals(provider: string, ids: readonly number[], titles: readonly string[]): Promise<FeedItem[]> {
      if (ids.length === 0 && titles.length === 0) return [];
      const data = await client.get<{ items: FeedItem[] }>(
        `/api/v1/catalog/external/batch${query({ provider, ids: ids.join(','), titles: titles.join('|') })}`,
        { ttlMs: FEED_TTL_MS },
      );
      return data.items;
    },
    async external(provider: string, id: number): Promise<FeedItem | null> {
      return client
        .get<{ data: FeedItem | null }>(`/api/v1/catalog/external/${provider}/${id}`, {
          ttlMs: FEED_TTL_MS,
        })
        .then((response) => response.data)
        .catch(() => null);
    },
  };
}
