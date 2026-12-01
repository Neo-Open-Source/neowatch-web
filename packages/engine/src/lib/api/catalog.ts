import type { PosterItem } from "../poster-item";
import { text } from "../text";
import type { CatalogKind } from "./types";
import type { ApiClient } from "./client";
import { query } from "./client";
import { normalizeCard, type WireCard } from "./normalize";
import type { BrowsePage, BrowseParams } from "./types";

const FEED_TTL_MS = 60_000;
const SEARCH_PAGE_SIZE = 12;

export type ListSort = "popular" | "top250" | "fresh";
export type Site = "neoani" | "neowatch";

export type MovieCollectionWire = {
  id: number;
  key: string;
  titles: { ru: string; uk: string; en: string };
  descriptions: { ru: string; uk: string; en: string };
  covers: string[];
  size: number;
};

export type FacetsWire = {
  ageRatings: string[];
  formats: string[];
  kinds: CatalogKind[];
  statuses: string[];
  genres: string[];
  tags: string[];
  countries: string[];
};

export type MediaDetail = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  originalTitle: string | null;
  titleEn?: string | null | undefined;
  titleUk?: string | null | undefined;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  banner: string | null;
  bannerOriginal?: string | null;
  description: string | null;
  ageRating: string | null;
  status: string;
  genres: string[];
  rating: number | null;
  votes: number | null;
  releaseDate: string | null;
  runtime: number | null;
  aliases: string[];
  characters: {
    id: number;
    name: string;
    russian: string | null;
    image: string;
    imageOriginal?: string | null;
    role: "main" | "support";
    seiyuu: string | null;
    vaImage: string | null;
    vaImageOriginal?: string | null;
  }[];
  players: { provider: string; translation: string; url: string; season: number | null; episode: number | null }[];
  episodeImages?: { episode: number | null; url: string; original?: string | null | undefined }[] | undefined;
  franchise: {
    title: string;
    entries: {
      title: string;
      year: number | null;
      poster: string | null;
      posterOriginal?: string | null | undefined;
      position: number;
      relation: string | null;
      externalIds: { yani: number | null; shikimori: number | null; mal: number | null };
    }[];
  } | null;
};

export type FeedItem = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  originalTitle: string | null;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  description: string | null;
  ageRating: string | null;
  rating: number | null;
  status: string;
  genres: string[];
  externalIds: { yani: number | null };
  addedAt: number | null;
  lastEpisode: number | null;
  firstEpisode?: number | null | undefined;
  addedFrom?: number | null | undefined;
  addedTo?: number | null | undefined;
  site: Site;
};

type ListWire = {
  feed: string;
  page: number;
  total: number;
  items: FeedItem[];
};

type SearchWireItem = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  rating: number | null;
  votes: number | null;
  genres: string[];
  site: Site;
  score: number;
};

type SearchWire = {
  q: string;
  page: number;
  total: number;
  items: SearchWireItem[];
};

export type CatalogFilters = {
  yearFrom?: number | undefined;
  yearTo?: number | undefined;
  genres?: string[] | undefined;
  tags?: string[] | undefined;
  countries?: string[] | undefined;
  site?: string | undefined;
  kind?: string | undefined;
  ageRating?: string | undefined;
  status?: string | undefined;
  format?: string | undefined;
};

export type CatalogSearchPage = {
  page: number;
  hasMore: boolean;
  totalResults: number;
  items: {
    key: string;
    kind: CatalogKind;
    format: string | null;
    title: string;
    titleEnglish: string | null;
    titleOriginal: string | null;
    year: number | null;
    poster: string | null;
    posterOriginal?: string | null | undefined;
    rating: number | null;
    genres: string[];
    site: Site;
  }[];
};

function badgeFor(item: FeedItem): string | undefined {
  const addedFirst = item.addedFrom ?? null;
  const addedLast = item.addedTo ?? null;
  const first = addedFirst ?? item.firstEpisode ?? null;
  const last = addedLast ?? item.lastEpisode ?? null;
  if (last === null) return undefined;
  if (first !== null && first < last) return `${text.calendar.episodes} ${first}-${last}`;
  return `${text.calendar.episode} ${last}`;
}

export function toPosterItem(item: FeedItem): PosterItem {
  return {
    key: String(item.id),
    id: item.id,
    kind: item.kind,
    format: item.format,
    title: item.title,
    titleOriginal: item.originalTitle,
    titleEnglish: null,
    year: item.year,
    poster: item.poster,
    posterOriginal: item.posterOriginal,
    rating: item.rating ?? 0,
    genresRu: item.genres,
    ageRating: item.ageRating,
    description: item.description,
    badge: badgeFor(item),
    addedAt: item.addedAt,
    lastEpisode: item.lastEpisode,
    firstEpisode: item.firstEpisode,
    addedFrom: item.addedFrom,
    addedTo: item.addedTo,
    available: true,
  };
}

export type SimilarItem = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  rating: number | null;
  votes: number | null;
  genres: string[];
  site: Site;
};

export type ScheduleItem = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  at: number;
  episode: number | null;
  site: Site;
};

export type CollectionSummary = {
  id: number;
  title: string;
  description: string | null;
  covers: string[];
  coversOriginal?: string[] | undefined;
  likes: number;
  dislikes: number;
  views: number;
  size: number;
  createdAt: number;
};

export type CollectionEntry = {
  yaniId: number;
  title: string;
  year: number | null;
  rating: number | null;
  format: string | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
};

export type CollectionDetail = CollectionSummary & { entries: CollectionEntry[] };

export type CollectionList = { items: CollectionSummary[]; nextOffset: number | null };

export type CollectionPage = {
  collection: CollectionDetail;
  items: FeedItem[];
  entries: CollectionEntry[];
};

export function createCatalogApi(client: ApiClient) {
  return {
    async schedule(days = 14, site: Site | "all" = "all"): Promise<ScheduleItem[]> {
      const data = await client.get<{ items: ScheduleItem[] }>(
        `/api/v1/catalog/schedule${query({ days, site })}`,
        { ttlMs: FEED_TTL_MS },
      );
      return data.items;
    },
    async collections(offset = 0, limit = 24): Promise<CollectionList> {
      const data = await client.get<CollectionList>(
        `/api/v1/catalog/collections${query({ offset, limit, safe: 1 })}`,
        { ttlMs: 600_000 },
      );
      return data;
    },
    async collection(id: number): Promise<CollectionPage | null> {
      return client
        .get<CollectionPage>(`/api/v1/catalog/collections/${id}`, { ttlMs: 600_000 })
        .catch(() => null);
    },
    async similar(id: string, limit = 12): Promise<SimilarItem[]> {
      const data = await client.get<{ items: SimilarItem[] }>(
        `/api/v1/catalog/similar/${id}?limit=${limit}`,
        { ttlMs: FEED_TTL_MS },
      );
      return data.items;
    },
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
    async media(id: string): Promise<MediaDetail> {
      return client.get<MediaDetail>(`/api/v1/catalog/media/${id}`, { ttlMs: FEED_TTL_MS });
    },
    async browse(params: BrowseParams = {}): Promise<BrowsePage> {
      const path = `/api/v1/catalog/browse${query(params)}`;
      const page = await client.get<Omit<BrowsePage, "items"> & { items: WireCard[] }>(path, {
        ttlMs: FEED_TTL_MS,
      });
      return { ...page, items: page.items.map(normalizeCard) };
    },

    async movieCollections(): Promise<MovieCollectionWire[]> {
      const page = await client.get<{ items: MovieCollectionWire[] }>(
        "/api/v1/catalog/collections/movies",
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

    async facets(site: Site | "all" = "all"): Promise<FacetsWire> {
      return client.get<FacetsWire>(`/api/v1/catalog/facets${query({ site })}`, {
        ttlMs: FEED_TTL_MS,
      });
    },

    async lists(sort: ListSort, limit = 40, site: Site | "all" = "all"): Promise<PosterItem[]> {
      const path = `/api/v1/catalog/lists/${sort}${query({ page: 1, limit, site })}`;
      const page = await client.get<ListWire>(path, { ttlMs: FEED_TTL_MS });
      return page.items.map(toPosterItem);
    },

    async search(q: string, page = 1, filters: CatalogFilters = {}): Promise<CatalogSearchPage> {
      const params = {
        q,
        page,
        limit: SEARCH_PAGE_SIZE,
        ...(filters.yearFrom !== undefined ? { yearFrom: filters.yearFrom } : {}),
        ...(filters.yearTo !== undefined ? { yearTo: filters.yearTo } : {}),
        ...(filters.genres !== undefined && filters.genres.length > 0
          ? { genres: filters.genres.join(",") }
          : {}),
        ...(filters.tags !== undefined && filters.tags.length > 0
          ? { tags: filters.tags.join(",") }
          : {}),
        ...(filters.countries !== undefined && filters.countries.length > 0
          ? { countries: filters.countries.join(",") }
          : {}),
        ...(filters.site !== undefined ? { site: filters.site } : {}),
        ...(filters.kind !== undefined ? { kind: filters.kind } : {}),
        ...(filters.ageRating !== undefined ? { ageRating: filters.ageRating } : {}),
        ...(filters.status !== undefined ? { status: filters.status } : {}),
        ...(filters.format !== undefined ? { format: filters.format } : {}),
      };
      const path = `/api/v1/catalog/search${query(params)}`;
      const data = await client.get<SearchWire>(path);
      return {
        page,
        hasMore: page * SEARCH_PAGE_SIZE < data.total,
        totalResults: data.total,
        items: data.items.map((item) => ({
          key: String(item.id),
          kind: item.kind,
          format: item.format,
          title: item.title,
          titleEnglish: null,
          titleOriginal: null,
          year: item.year,
          poster: item.poster,
          posterOriginal: item.posterOriginal,
          rating: item.rating,
          genres: item.genres,
          site: item.site,
        })),
      };
    },
  };
}
