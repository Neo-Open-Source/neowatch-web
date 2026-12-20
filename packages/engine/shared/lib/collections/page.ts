import type { Api } from "../api";
import { toPosterItem } from "../api/catalog";
import type { Site } from "../api/catalog/types";
import type { PosterItem } from "../poster-item";

export type CollectionView = {
  label: string;
  description: string;
  cards: PosterItem[];
  found: boolean;
};

export async function loadCollectionPage(
  api: Api,
  slug: string,
  site: Site,
): Promise<CollectionView> {
  const { title, description, cards } =
    site === "neowatch" ? await movieCollection(api, slug) : await animeCollection(api, slug);

  return {
    label: title ?? slug,
    description: description ?? "",
    cards,
    found: title !== null,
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
  const page = slug === '' ? null : await api.catalog.collection(slug);
  const resolved = new Map((page?.items ?? []).map((item) => [item.externalIds.yani, item]));
  const cards = (page?.entries ?? []).map((entry): PosterItem => {
    const item = resolved.get(entry.yaniId);
    if (item !== undefined) return toPosterItem(item);
    return {
      key: String(entry.yaniId),
      id: entry.yaniId,
      kind: "anime",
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
  return {
    title: page?.collection.title ?? null,
    description: page?.collection.description ?? null,
    cards,
  };
}
