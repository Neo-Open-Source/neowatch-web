import type { ApiClient } from "../client";
import { FEED_TTL_MS } from "./constants";
import type { DetailPayload, EpisodeStill, MediaDetail } from "./types";

export function createMediaApi(client: ApiClient) {
  return {
    async detail(id: string): Promise<DetailPayload> {
      return client.get<DetailPayload>(`/api/v1/catalog/media/${id}/detail`, {
        ttlMs: FEED_TTL_MS,
      });
    },
    async media(
      id: string,
      options: { season?: number | null; episode?: number | null; players?: boolean } = {},
    ): Promise<MediaDetail> {
      const params = new URLSearchParams();
      if (options.season !== undefined && options.season !== null) {
        params.set("season", String(options.season));
      }
      if (options.episode !== undefined && options.episode !== null) {
        params.set("episode", String(options.episode));
      }
      if (options.players === false) params.set("players", "0");
      const query = params.size > 0 ? `?${params.toString()}` : "";
      return client.get<MediaDetail>(`/api/v1/catalog/media/${id}${query}`, {
        ttlMs: FEED_TTL_MS,
      });
    },
    async stills(
      id: string,
      options: { season: number | null; from: number; to: number },
    ): Promise<EpisodeStill[]> {
      const params = new URLSearchParams({ from: String(options.from), to: String(options.to) });
      if (options.season !== null) params.set("season", String(options.season));
      const data = await client.get<{ items: EpisodeStill[] }>(
        `/api/v1/catalog/media/${id}/stills?${params.toString()}`,
        { ttlMs: FEED_TTL_MS },
      );
      return data.items;
    },
  };
}
