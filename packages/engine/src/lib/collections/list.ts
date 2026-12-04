import { module } from "@neowatch/module";
import type { Api } from "../api";
import { safeApi } from "../api/safe";
import type { CollectionSummary } from "../../data/types";
import { buildMeta, type MetaResult } from "../seo/head";

export type CollectionsIndex = {
  collections: CollectionSummary[];
  nextOffset: number | null;
  meta: MetaResult;
};

const PAGE_SIZE = 24;

export async function loadCollectionsIndex(
  api: Api,
  origin: string,
  offsetParam: string | null,
): Promise<CollectionsIndex> {
  const offset = Number.parseInt(offsetParam ?? "0", 10);
  const movies = module.id === "movies" ? await safeApi(api.catalog.movieCollections(), []) : [];
  const page =
    module.id === "movies"
      ? { items: [], nextOffset: null }
      : await api.catalog
          .collections(Number.isFinite(offset) ? offset : 0, PAGE_SIZE)
          .catch(() => ({ items: [], nextOffset: null }));

  const collections: CollectionSummary[] =
    module.id === "movies"
      ? movies.map((item) => ({
          slug: item.key,
          title: item.titles.ru,
          kind: module.kinds[0] ?? "movie",
          total: item.size,
          covers: item.covers,
          coversOriginal: item.covers,
          likes: 0,
        }))
      : page.items.map((item) => ({
          slug: String(item.id),
          title: item.title.trim(),
          kind: module.kinds[0] ?? "movie",
          total: item.size,
          covers: item.covers.map((cover) => cover),
          coversOriginal: item.coversOriginal,
          likes: item.likes,
        }));

  return {
    collections,
    nextOffset: page.nextOffset,
    meta: buildMeta({
      site: origin,
      siteName: module.brand,
      path: "/collections",
      title: module.title,
      description: module.description,
    }),
  };
}
