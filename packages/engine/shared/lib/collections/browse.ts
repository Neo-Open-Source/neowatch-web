import type { CollectionSummary } from "../../data/types";
import type { Api } from "../api";
import type { Site } from "../api/catalog/types";
import { safeApi } from "../api/safe";

export type CollectionsIndex = {
  collections: CollectionSummary[];
  nextOffset: number | null;
};

const PAGE_SIZE = 24;

function toSummary(
  slug: string,
  title: string,
  size: number,
  covers: string[],
  coversOriginal: string[],
  likes: number,
  kind: CollectionSummary["kind"],
): CollectionSummary {
  return { slug, title: title.trim(), kind, total: size, covers, coversOriginal, likes };
}

export async function loadCollectionsIndex(
  api: Api,
  site: Site,
  offsetParam: string | null,
): Promise<CollectionsIndex> {
  const kind: CollectionSummary["kind"] = site === "neoani" ? "anime" : "movie";

  if (site === "neowatch") {
    const movies = await safeApi(api.catalog.movieCollections(site), []);
    return {
      collections: movies.map((item) =>
        toSummary(item.key, item.titles.ru, item.size, item.covers, item.covers, 0, kind),
      ),
      nextOffset: null,
    };
  }

  const offset = Number.parseInt(offsetParam ?? "0", 10);
  const page = await api.catalog
    .collections(Number.isFinite(offset) ? offset : 0, PAGE_SIZE, site)
    .catch(() => ({ items: [], nextOffset: null }));

  return {
    collections: page.items.map((item) =>
      toSummary(
        String(item.id),
        item.title,
        item.size,
        item.covers,
        item.coversOriginal ?? item.covers,
        item.likes,
        kind,
      ),
    ),
    nextOffset: page.nextOffset,
  };
}
