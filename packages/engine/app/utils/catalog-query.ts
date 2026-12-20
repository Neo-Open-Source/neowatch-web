export const FILTER_PARAMS = ["genre", "tag", "country", "ageRating", "format", "status"] as const;

export type FilterParam = (typeof FILTER_PARAMS)[number];

export interface CatalogFilterState {
  genre: string[];
  tag: string[];
  country: string[];
  ageRating: string[];
  format: string[];
  status: string[];
  yearFrom: string;
  yearTo: string;
}

type QueryValue = string | (string | null)[] | null | undefined;
type Query = Record<string, QueryValue>;

const asList = (value: QueryValue): string[] => {
  if (Array.isArray(value)) return value.filter((item): item is string => item !== null && item !== "");
  return typeof value === "string" && value !== "" ? [value] : [];
};

export function readFilters(query: Query): CatalogFilterState {
  return {
    genre: asList(query.genre),
    tag: asList(query.tag),
    country: asList(query.country),
    ageRating: asList(query.ageRating),
    format: asList(query.format),
    status: asList(query.status),
    yearFrom: typeof query.yearFrom === "string" ? query.yearFrom : "",
    yearTo: typeof query.yearTo === "string" ? query.yearTo : "",
  };
}

export function catalogQuery(query: Query, filters: CatalogFilterState): Query {
  const next: Query = {};
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === "") continue;
    if ((FILTER_PARAMS as readonly string[]).includes(key) || key === "page") continue;
    next[key] = value;
  }
  for (const param of FILTER_PARAMS) {
    if (filters[param].length > 0) next[param] = filters[param];
  }
  if (filters.yearFrom !== "") next.yearFrom = filters.yearFrom;
  if (filters.yearTo !== "") next.yearTo = filters.yearTo;
  return next;
}

export function resetCatalogQuery(query: Query): Query {
  const next: Query = {};
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === "") continue;
    if ((FILTER_PARAMS as readonly string[]).includes(key) || key === "page") continue;
    next[key] = value;
  }
  return next;
}

export function hasFilters(filters: CatalogFilterState): boolean {
  return (
    FILTER_PARAMS.some((param) => filters[param].length > 0) ||
    filters.yearFrom !== "" ||
    filters.yearTo !== ""
  );
}

export function queryToString(query: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === "") continue;
    if (Array.isArray(value)) {
      for (const item of value) if (item !== null && item !== "") params.append(key, item);
    } else {
      params.set(key, value);
    }
  }
  return params.toString();
}
