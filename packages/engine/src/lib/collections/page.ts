import { module } from "@neowatch/module";
import type { Api } from "../api";
import { toPosterItem } from "../api/catalog";
import type { PosterItem } from "../poster-item";
import { buildMeta, type MetaResult } from "../seo/head";

export type CollectionView = {
  label: string;
  title: string;
  description: string;
  cards: PosterItem[];
  meta: MetaResult;
  found: boolean;
};

export async function loadCollectionPage(
  api: Api,
  slug: string,
  origin: string,
): Promise<CollectionView> {
  const { title, description, cards } =
    module.id === "movies" ? await movieCollection(api, slug) : await animeCollection(api, slug);

  return {
    label: title ?? slug,
    title: title ?? module.title,
    description: description ?? module.description,
    cards,
    found: title !== null,
    meta: buildMeta({
      site: origin,
      siteName: module.brand,
      path: `/collections/${slug}`,
      title: title ?? module.title,
      description: description ?? module.description,
    }),
  };
}

async function movieCollection(
  api: Api,
  slug: string,
): Promise<{ title: string | null; description: string | null; cards: PosterItem[] }> {
  const page = await api.catalog.movieCollection(slug);
  if (page === null) return { title: null, description: null, cards: [] };
  return {
    title: page.collection.titles.ru,
    description: page.collection.descriptions.ru,
    cards: page.items,
  };
}

async function animeCollection(
  api: Api,
  slug: string,
): Promise<{ title: string | null; description: string | null; cards: PosterItem[] }> {
  const id = Number.parseInt(slug, 10);
  const page = Number.isFinite(id) ? await api.catalog.collection(id) : null;
  const resolved = new Map((page?.items ?? []).map((item) => [item.externalIds.yani, item]));
  const cards = (page?.entries ?? []).map((entry): PosterItem => {
    const item = resolved.get(entry.yaniId);
    if (item !== undefined) return toPosterItem(item);
    return {
      key: String(entry.yaniId),
      id: entry.yaniId,
      kind: module.kinds[0] ?? "movie",
      format: entry.format,
      title: entry.title,
      titleOriginal: null,
      titleEnglish: null,
      year: entry.year,
      poster: entry.poster,
      posterOriginal: entry.posterOriginal,
      rating: entry.rating ?? 0,
      genresRu: [],
      ageRating: null,
      description: null,
      href: `/catalog?q=${encodeURIComponent(entry.title)}`,
      available: false,
    };
  });
  return { title: page?.collection.title ?? null, description: page?.collection.description ?? null, cards };
}
