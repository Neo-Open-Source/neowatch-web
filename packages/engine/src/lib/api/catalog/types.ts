import type { CatalogKind } from "../types";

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
  episodeImages?: { episode: number | null; season?: number | null; url: string; original?: string | null | undefined }[] | undefined;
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
