export type SearchState = "initial" | "loading" | "empty" | "error";

export const SEARCH_PAGE_SIZE = 12;

export interface SearchItem {
  key: string;
  kind: string;
  format: string | null;
  title: string;
  titleEnglish: string | null;
  titleOriginal: string | null;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null | undefined;
  site: "neoani" | "neowatch";
  rating?: number | undefined;
}

export interface SearchFilters {
  yearFrom?: number | undefined;
  yearTo?: number | undefined;
  genres?: string[] | undefined;
  countries?: string[] | undefined;
  tags?: string[] | undefined;
  ageRating?: string | undefined;
  status?: string | undefined;
  format?: string | undefined;
}

export interface SearchResultPage {
  page: number;
  hasMore: boolean;
  totalResults: number;
  items: SearchItem[];
}
