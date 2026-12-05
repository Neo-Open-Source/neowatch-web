import { module } from "@neowatch/module";
import type { Api } from "../api";
import type { MovieCollectionWire } from "../api/catalog/types";
import { safeApi } from "../api/safe";
import type { CollectionSummary } from "../../data/types";
import { buildMeta, type MetaResult } from "../seo/head";

export type CollectionsIndex = {
  collections: CollectionSummary[];
  nextOffset: number | null;
  meta: MetaResult;
};

const PAGE_SIZE = 24;
const HOME_LIMIT = 6;

function toSummary(
  slug: string,
  title: string,
  size: number,
  covers: string[],
  coversOriginal: string[],
  likes: number,
): CollectionSummary {
  return {
    slug,
    title: title.trim(),
    kind: module.kinds[0] ?? "movie",
    total: size,
    covers,
    coversOriginal,
    likes,
  };
}

function toMovieSummary(item: MovieCollectionWire): CollectionSummary {
  return toSummary(item.key, item.titles.ru, item.size, item.covers, item.covers, 0);
}

export async function loadHomeCollections(api: Api): Promise<CollectionSummary[]> {
  if (module.id === "movies") {
    return (await safeApi(api.catalog.movieCollections(), [])).map(toMovieSummary);
  }
  const items = await safeApi(
    api.catalog.collections(0, HOME_LIMIT).then((page) => page.items),
    [],
  );
  return items.map((item) =>
    toSummary(
      String(item.id),
      item.title,
      item.size,
      item.covers,
      item.coversOriginal ?? item.covers,
      item.likes,
    ),
  );
}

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
      ? movies.map(toMovieSummary)
      : page.items.map((item) =>
          toSummary(
            String(item.id),
            item.title,
            item.size,
            item.covers,
            item.coversOriginal ?? item.covers,
            item.likes,
          ),
        );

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
