import type { CatalogKind } from "./api/types";

export interface PosterItem {
  key: string;
  id?: number | undefined;
  kind: CatalogKind;
  format: string | null;
  title: string;
  titleOriginal: string | null;
  titleEnglish: string | null;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  backdrop?: string | null;
  rating: number;
  genresRu: string[];
  ageRating: string | null;
  description: string | null;
  badge?: string | undefined;
  addedAt?: number | null | undefined;
  lastEpisode?: number | null | undefined;
  firstEpisode?: number | null | undefined;
  lastSeason?: number | null | undefined;
  lastSeasonEpisode?: number | null | undefined;
  addedFrom?: number | null | undefined;
  addedTo?: number | null | undefined;
  href?: string | undefined;
  rank?: number | undefined;
  plainRank?: boolean | undefined;
  available: boolean;
}
