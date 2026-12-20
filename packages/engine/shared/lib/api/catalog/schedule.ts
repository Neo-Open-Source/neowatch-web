import type { ApiClient } from "../client";
import { query } from "../client";
import { FEED_TTL_MS } from "./constants";
import type { ScheduleItem, Site } from "./types";

export function createScheduleApi(client: ApiClient) {
  return {
    async schedule(days = 14, site: Site | "all" = "all"): Promise<ScheduleItem[]> {
      const data = await client.get<{ items: ScheduleItem[] }>(
        `/api/v1/catalog/schedule${query({ days, site })}`,
        { ttlMs: FEED_TTL_MS },
      );
      return data.items;
    },
  };
}
