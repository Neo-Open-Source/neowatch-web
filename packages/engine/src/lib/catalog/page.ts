import { module } from "@neowatch/module";
import type { Api } from "../api";
import type { CatalogKind } from "../api/types";
import type { CatalogFilters, Site } from "../api/catalog/types";
import type { PosterItem } from "../poster-item";
import { safeApi } from "../api/safe";
import { buildMeta, type MetaResult } from "../seo/head";
import { text } from "../text";

export type CatalogSort = keyof typeof text.sorts;

const PAGE_SIZE = 60;
const FEEDS: Record<CatalogSort, "popular" | "top250" | "fresh"> = {
  popular: "popular",
  top_rating: "top250",
  created_at: "fresh",
};

type CatalogBase = {
  sort: CatalogSort;
  cards: PosterItem[];
  page: number;
  hasMore: boolean;
};

export type CatalogPage =
  | ({ fragment: true } & CatalogBase)
  | ({
      fragment: false;
      query: Record<string, string>;
      genres: string[];
      tags: string[] | undefined;
      countries: string[] | undefined;
      ageRatings: string[] | undefined;
      formats: string[] | undefined;
      statuses: string[] | undefined;
      meta: MetaResult;
    } & CatalogBase);

type CatalogInput = {
  api: Api;
  origin: string;
  search: URLSearchParams;
  fragment: boolean;
};

export async function loadCatalogPage(input: CatalogInput): Promise<CatalogPage> {
  const { api, search, fragment } = input;
  const sort = resolveSort(search.get("sort"));
  const page = positiveInt(search.get("page")) ?? 1;
  const years = { yearFrom: positiveInt(search.get("yearFrom")), yearTo: positiveInt(search.get("yearTo")) };
  const genreParams = search.getAll("genre");
  const site: Site = module.id === "anime" ? "neoani" : "neowatch";

  const filters: CatalogFilters = {
    site,
    ...(years.yearFrom !== undefined ? { yearFrom: years.yearFrom } : {}),
    ...(years.yearTo !== undefined ? { yearTo: years.yearTo } : {}),
    ...(genreParams.length > 0 ? { genres: genreParams } : {}),
    ...(search.get("tag") ? { tags: search.getAll("tag") } : {}),
    ...(search.get("country") ? { countries: search.getAll("country") } : {}),
    ...(search.get("kind") ? { kind: search.get("kind") ?? undefined } : {}),
    ...(search.get("ageRating") ? { ageRating: search.get("ageRating") ?? undefined } : {}),
    ...(search.get("status") ? { status: search.get("status") ?? undefined } : {}),
    ...(search.get("format") ? { format: search.get("format") ?? undefined } : {}),
  };

  const queryText = search.get("q") ?? "";
  const searching = queryText !== "" || search.has("tag") || search.has("country");

  const browse = await safeApi(
    api.catalog.browse({
      sort: FEEDS[sort],
      page,
      limit: PAGE_SIZE,
      site,
      ...(search.get("kind") ? { kind: search.get("kind") as CatalogKind } : {}),
      ...(genreParams.length > 0 ? { genres: genreParams } : {}),
      ...(years.yearFrom !== undefined ? { yearFrom: years.yearFrom } : {}),
      ...(years.yearTo !== undefined ? { yearTo: years.yearTo } : {}),
      ...(search.get("ageRating") ? { ageRating: search.get("ageRating") ?? undefined } : {}),
      ...(search.get("status") ? { status: search.get("status") ?? undefined } : {}),
      ...(search.get("format") ? { format: search.get("format") ?? undefined } : {}),
    }),
    { items: [], page, total: 0, hasMore: false },
  );

  const found = searching
    ? await api.catalog.search(queryText, page, filters).catch(() => null)
    : null;
  const cards: PosterItem[] =
    found !== null ? found.items : browse.items.map((item) => ({ ...item, badge: undefined }));
  const hasMore = found !== null ? found.hasMore : browse.hasMore && cards.length > 0;

  const base: CatalogBase = { sort, cards, page, hasMore };
  if (fragment) return { fragment: true, ...base };

  const facets = await api.catalog.facets(site).catch(() => null);
  const genres =
    facets?.genres.slice().sort((a, b) => a.localeCompare(b, "ru")) ??
    [...new Set(cards.flatMap((card) => card.genresRu))].sort((a, b) => a.localeCompare(b, "ru"));

  return {
    fragment: false,
    ...base,
    query: Object.fromEntries(
      [...search].filter(([key]) => key !== "sort"),
    ),
    genres,
    tags: facets?.tags,
    countries: facets?.countries,
    ageRatings: facets?.ageRatings,
    formats: facets?.formats,
    statuses: facets?.statuses,
    meta: buildMeta({
      site: input.origin,
      siteName: module.brand,
      path: sort === "popular" ? "/catalog" : `/catalog?sort=${sort}`,
      title: text.sorts[sort],
      description: `${text.sorts[sort]}: ${module.description}`,
    }),
  };
}

function resolveSort(raw: string | null): CatalogSort {
  return Object.hasOwn(FEEDS, raw ?? "") ? (raw as CatalogSort) : "popular";
}

function positiveInt(value: string | null): number | undefined {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}
