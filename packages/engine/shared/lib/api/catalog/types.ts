import type { CatalogKind } from "../types";
import type { PosterItem } from "../../poster-item";

export type ListSort = "popular" | "top250" | "fresh";
export type Site = "neoani" | "neowatch";

export type EpisodeStill = {
  season?: number | null;
  episode: number | null;
  url: string;
  original?: string | null;
};

export type EpisodePageWire = {
  season: number | null;
  seasons: number[];
  totalSeasons: number | null;
  total: number;
  next: number | null;
  banner: string | null;
  bannerOriginal: string | null;
  items: {
    number: number;
    image: string | null;
    original: string | null;
    available: boolean;
  }[];
};

export type DetailCard = {
  id: number | null;
  kind: CatalogKind;
  format: string | null;
  title: string;
  originalTitle?: string | null;
  titleEn?: string | null;
  titleUk?: string | null;
  year: number | null;
  poster: string | null;
  posterOriginal: string | null;
  rating: number;
  genres: string[];
  badge: string | null;
  rank: number | null;
};

export type DetailPayload = {
  id: number;
  kind: CatalogKind;
  format: string | null;
  title: string;
  originalTitle: string | null;
  poster: string | null;
  posterOriginal: string | null;
  banner: string | null;
  bannerOriginal: string | null;
  description: string | null;
  ageRating: string | null;
  rating: number | null;
  votes: number | null;
  site: string;
  ratings: { source: string; value: number; votes: number }[];
  externalIds?: {
    yani: number | null;
    shikimori?: number | null;
    mal?: number | null;
    anilist?: number | null;
    vibix?: number | null;
    kp?: number | null;
    imdb?: string | null;
    tmdb?: number | null;
  } | undefined;
  year: number | null;
  status: string;
  genres: string[];
  seasons: number | null;
  episodes: number | null;
  minutes: number | null;
  names: { en: string; uk: string; original: string; alternatives: string[] };
  characters: {
    main: MediaDetail["characters"];
    support: MediaDetail["characters"];
  };
  staff: { name: string; roles: string[]; image: string | null }[];
  franchise: DetailCard[];
  similar: DetailCard[];
};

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
  library?: string | undefined;
  releaseDate: string | null;
  runtime: number | null;
  totalSeasons?: number | null | undefined;
  totalEpisodes?: number | null | undefined;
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
  players: {
    provider: string;
    translation: string;
    url: string;
    season: number | null;
    episode: number | null;
    sourceId?: string | null;
  }[];
  seasonStats: { season: number; episodes: number; firstEpisode: number }[];
  episodes: number[];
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
  titleEn?: string | null | undefined;
  titleUk?: string | null | undefined;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  description: string | null;
  ageRating: string | null;
  rating: number | null;
  status: string;
  genres: string[];
  externalIds: {
    yani: number | null;
    shikimori?: number | null;
    mal?: number | null;
    anilist?: number | null;
    vibix?: number | null;
    kp?: number | null;
    imdb?: string | null;
    tmdb?: number | null;
  };
  addedAt: number | null;
  lastEpisode: number | null;
  firstEpisode?: number | null | undefined;
  lastSeason?: number | null | undefined;
  lastSeasonEpisode?: number | null | undefined;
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
  items: (PosterItem & { site: Site })[];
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
  season: number | null;
  finale: boolean;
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
