import type { ApiClient } from "../client";
import { FEED_TTL_MS } from "./constants";
import type { MediaDetail, SimilarItem } from "./types";

export function createMediaApi(client: ApiClient) {
  return {
    async similar(id: string, limit = 12): Promise<SimilarItem[]> {
      const data = await client.get<{ items: SimilarItem[] }>(
        `/api/v1/catalog/similar/${id}?limit=${limit}`,
        { ttlMs: FEED_TTL_MS },
      );
      return data.items;
    },
    async media(id: string): Promise<MediaDetail> {
      return client.get<MediaDetail>(`/api/v1/catalog/media/${id}`, { ttlMs: FEED_TTL_MS });
    },
  };
}
