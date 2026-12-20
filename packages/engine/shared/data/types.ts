import type { CatalogKind } from "../lib/api/types";
import type { EntryStatus } from "../lib/entry-status";
import type { PosterItem } from "../lib/poster-item";

export interface DetailRelated {
  badge: string;
  name: string;
  meta: string;
  href: string;
  poster?: string | null;
  posterOriginal?: string | null | undefined;
}

export interface DetailCharacter {
  name: string;
  role: string;
  va: string;
  image?: string | undefined;
  imageOriginal?: string | null | undefined;
  vaImage?: string | undefined;
  vaImageOriginal?: string | null | undefined;
}

export interface DetailData {
  id: string;
  kind: CatalogKind;
  externalIds?: {
    shikimori?: number | null;
    mal?: number | null;
    anilist?: number | null;
    vibix?: number | null;
    kp?: number | null;
    imdb?: string | null;
    tmdb?: number | null;
  } | undefined;
  title: string;
  titleOriginal: string;
  poster?: string | undefined;
  posterOriginal?: string | undefined;
  banner?: string | undefined;
  bannerOriginal?: string | undefined;
  rating: number;
  ratings: { source: string; value: number; votes: number }[];
  votes: string;
  votesCount?: number | undefined;
  ageRating?: string | undefined;
  entry: { status: EntryStatus; eps: number; score: number } | null;
  progress: { done: number; total: number };
  names: { ru: string; en: string; uk?: string; original: string; alternatives: string[] };
  info: [string, string][];
  tags: string[];
  description: string;
  related: DetailRelated[];
  franchiseCards: PosterItem[];
  similar: PosterItem[];
  mainChars: DetailCharacter[];
  sideChars: DetailCharacter[];
  staffCast: DetailCharacter[];
  staffCrew: { role: string; names: string[] }[];
}

export interface EpisodeItem {
  key: string;
  title: string;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  kind: CatalogKind;
  season: number | null;
  label: string;
  time: string;
  finale: boolean;
  day: string;
  month: string;
  weekday: string;
  date: string;
}

export interface CollectionSummary {
  slug: string;
  title: string;
  kind: CatalogKind;
  total: number;
  covers: string[];
  coversOriginal?: string[] | undefined;
  likes?: number | undefined;
}

export interface HomeData {
  recent: PosterItem[];
  popular: PosterItem[];
  episodes: EpisodeItem[];
  collections: CollectionSummary[];
  genres: string[];
}

export interface ContentSource {
  home(kinds: CatalogKind[]): Promise<HomeData>;
  catalog(kind?: CatalogKind): Promise<PosterItem[]>;
  calendar(): Promise<EpisodeItem[]>;
  collections(): Promise<CollectionSummary[]>;
}
