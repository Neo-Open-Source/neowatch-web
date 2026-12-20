import type { PosterItem } from "../poster-item";
import type { Site } from "./catalog/types";

export type CatalogKind = "movie" | "tv" | "anime" | "dorama" | "eastern";

type MediaSourceType = "movie" | "tv";

export interface Card {
  key: string;
  kind: CatalogKind;
  tmdbId: number | null;
  kpId: number | null;
  imdbId: string | null;
  shikimoriId: number | null;
  title: string;
  titleOriginal: string | null;
  titleEnglish: string | null;
  year: number | null;
  releaseDate: string | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  description: string | null;
  rating: number;
  votes: number;
  genres: string[];
  genresRu: string[];
  tags: string[];
  tagsRu: string[];
  countries: string[];
  studios: string[];
  status: string | null;
  seasons: number | null;
  episodes: number | null;
  lastSeason: number | null;
  lastEpisode: number | null;
  ageRating: string | null;
  available: boolean;
}

export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export interface BrowsePage {
  items: PosterItem[];
  page: number;
  total: number;
  hasMore: boolean;
}

export type BrowseSort = "popular" | "top250" | "fresh";

export type BrowseParams = {
  sort?: BrowseSort | undefined;
  page?: number | undefined;
  limit?: number | undefined;
  site?: Site | "all" | undefined;
  kind?: CatalogKind | undefined;
  yearFrom?: number | undefined;
  yearTo?: number | undefined;
  genres?: readonly string[] | undefined;
  format?: string | undefined;
  ageRating?: string | undefined;
  status?: string | undefined;
};

interface PlaybackProvider {
  provider: string;
  url: string;
  type: string;
}

interface PlaybackTranslation {
  name: string | null;
  type: string | null;
  providers: PlaybackProvider[];
}

interface PlaybackEpisode {
  episode: number | null;
  translations: PlaybackTranslation[];
}

interface PlaybackSeason {
  season: number | null;
  episodes: PlaybackEpisode[];
}

interface PlaybackIds {
  kpId: number | null;
  imdbId: string | null;
  tmdbId: number | null;
  shikimoriId: number | null;
}

export interface Playback {
  kind: string | null;
  ids: PlaybackIds;
  seasons: PlaybackSeason[];
}

export type PlaybackParams = {
  kp?: number | undefined;
  tmdb?: number | undefined;
  imdb?: string | undefined;
  shikimori?: number | undefined;
  type?: MediaSourceType | undefined;
};
