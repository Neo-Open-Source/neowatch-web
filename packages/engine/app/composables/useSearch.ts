import { useDebounceFn } from "@vueuse/core";
import type { RecentItem } from "../../shared/lib/search/history";
import {
  addHistory,
  addRecent,
  clearHistory,
  clearRecent,
  readHistory,
  readRecent,
  removeHistory,
  removeRecent,
} from "../../shared/lib/search/history";

export interface SearchItem {
  key: string;
  kind: string;
  format: string | null;
  title: string;
  titleEnglish: string | null;
  titleOriginal: string | null;
  year: number | null;
  poster: string | null;
  posterOriginal?: string | null;
  site: "neoani" | "neowatch";
  rating?: number;
}

export interface SearchFacets {
  ageRatings: string[];
  formats: string[];
  statuses: string[];
  genres: string[];
  tags: string[];
  countries: string[];
}

export type SearchState = "initial" | "loading" | "ready" | "empty" | "error";

interface SearchResponse {
  items: SearchItem[];
  hasMore: boolean;
  page: number;
  totalResults: number;
}

export function useSearch() {
  const site = useSite();
  const query = ref("");
  const {
    filters,
    toggle: toggleFilter,
    setYear,
    reset: resetFilters,
    resetGroup,
  } = useFilterState();
  const items = ref<SearchItem[]>([]);
  const page = ref(1);
  const hasMore = ref(false);
  const state = ref<SearchState>("initial");
  const history = ref<string[]>([]);
  const recent = ref<RecentItem[]>([]);
  const filtersOpen = ref(false);
  const facets = ref<SearchFacets | null>(null);
  const facetsPending = ref(false);
  let requestId = 0;
  let controller: AbortController | null = null;

  const hasActiveFilters = computed(() => hasFilters(filters.value));

  const filterParams = computed(() => {
    const value = filters.value;
    const result: Record<string, string | string[]> = {};
    for (const param of FILTER_PARAMS) {
      if (value[param].length > 0) result[param] = value[param];
    }
    if (value.yearFrom !== "") result.yearFrom = value.yearFrom;
    if (value.yearTo !== "") result.yearTo = value.yearTo;
    return result;
  });

  async function run(reset: boolean): Promise<void> {
    const q = query.value.trim();
    if (q.length < 2) {
      state.value = "initial";
      items.value = [];
      hasMore.value = false;
      return;
    }
    const id = ++requestId;
    controller?.abort();
    controller = new AbortController();
    state.value = "loading";
    try {
      const response = await $fetch<SearchResponse>("/api/search", {
        query: {
          q,
          page: String(reset ? 1 : page.value + 1),
          site: site.apiSite,
          ...filterParams.value,
        },
        signal: controller.signal,
      });
      if (id !== requestId) return;
      items.value = reset ? response.items : [...items.value, ...response.items];
      page.value = response.page;
      hasMore.value = response.hasMore;
      state.value = items.value.length > 0 ? "ready" : "empty";
    } catch {
      if (id === requestId && controller?.signal.aborted !== true) state.value = "error";
    }
  }

  const debouncedRun = useDebounceFn(() => void run(true), 250);

  watch(query, () => {
    if (query.value.trim().length < 2) {
      requestId++;
      state.value = "initial";
      items.value = [];
      hasMore.value = false;
      return;
    }
    state.value = "loading";
    void debouncedRun();
  });

  watch(filters, () => void run(true), { deep: true });

  function refreshLocal(): void {
    history.value = readHistory();
    recent.value = readRecent();
  }

  function reset(): void {
    query.value = "";
    resetFilters();
    filtersOpen.value = false;
    items.value = [];
    hasMore.value = false;
    state.value = "initial";
  }

  async function toggleFilters(): Promise<void> {
    filtersOpen.value = !filtersOpen.value;
    if (!filtersOpen.value || facets.value !== null || facetsPending.value) return;
    facetsPending.value = true;
    try {
      facets.value = await $fetch<SearchFacets>("/api/catalog/facets", {
        query: { site: site.apiSite },
      });
    } finally {
      facetsPending.value = false;
    }
  }

  function openItem(item: SearchItem): void {
    addHistory(query.value);
    addRecent({
      key: item.key,
      kind: item.kind,
      title: item.title,
      titleEnglish: item.titleEnglish,
      titleOriginal: item.titleOriginal,
      poster: item.poster,
      posterOriginal: item.posterOriginal,
      site: item.site,
      rating: item.rating,
    });
  }

  function openRecent(item: RecentItem): void {
    addRecent(item);
  }

  function applyHistory(value: string): void {
    query.value = value;
  }

  function dropHistory(value: string): void {
    removeHistory(value);
    refreshLocal();
  }

  function dropAllHistory(): void {
    clearHistory();
    refreshLocal();
  }

  function dropAllRecent(): void {
    clearRecent();
    refreshLocal();
  }

  function dropRecent(key: string): void {
    removeRecent(key);
    refreshLocal();
  }

  return {
    site,
    query,
    filters,
    items,
    hasMore,
    state,
    history,
    recent,
    filtersOpen,
    facets,
    facetsPending,
    hasActiveFilters,
    run,
    refreshLocal,
    reset,
    toggleFilters,
    toggleFilter,
    setYear,
    resetFilters,
    resetGroup,
    openItem,
    openRecent,
    applyHistory,
    dropHistory,
    dropAllHistory,
    dropAllRecent,
    dropRecent,
  };
}
