<script setup lang="ts">
import { useIntersectionObserver } from "@vueuse/core";
import type { LocationQueryRaw } from "vue-router";
import type { PosterItem } from "../../shared/lib/poster-item";
import { text } from "../../shared/lib/text";
import Button from "../components/ui/Button.vue";
import CatalogEmpty from "../components/ui/CatalogEmpty.vue";
import CatalogGrid from "../components/ui/CatalogGrid.vue";
import CatalogToolbar from "../components/ui/CatalogToolbar.vue";
import FilterMenu from "../components/ui/FilterMenu.vue";
import type { FilterParam } from "../utils/catalog-query";

interface CatalogResponse {
  items: PosterItem[];
  hasMore: boolean;
  page: number;
  sort: string;
}

const site = useSite();
const route = useRoute();
const router = useRouter();
const { panelOpen } = useCatalogUi();

const facets = useFetch("/api/catalog/facets", {
  query: { site: site.apiSite },
  key: `catalog-facets-${site.id}`,
});

const {
  filters,
  toggle: toggleValue,
  setYear: setYearValue,
  resetGroup: resetGroupValue,
  replace,
} = useFilterState(readFilters(route.query));
const sort = computed(() => {
  const value = route.query.sort;
  return typeof value === "string" && value in text.sorts ? value : "popular";
});

const cards = ref<PosterItem[]>([]);
const page = ref(1);
const hasMore = ref(false);
const pending = ref(false);
const error = ref(false);
let requestId = 0;

const load = async (targetPage: number, append: boolean): Promise<void> => {
  const id = ++requestId;
  pending.value = true;
  error.value = false;
  try {
    const response = await $fetch<CatalogResponse>("/api/catalog", {
      query: { ...route.query, site: site.apiSite, page: String(targetPage) },
    });
    if (id !== requestId) return;
    cards.value = append ? [...cards.value, ...response.items] : response.items;
    page.value = response.page;
    hasMore.value = response.hasMore;
  } catch {
    if (id === requestId) error.value = true;
  } finally {
    if (id === requestId) pending.value = false;
  }
};

await Promise.all([facets, load(1, false)]);

watch(
  () => route.fullPath,
  () => {
    replace(readFilters(route.query));
    void load(1, false);
  },
);

const sentinel = ref<HTMLElement | null>(null);
useIntersectionObserver(
  sentinel,
  ([entry]) => {
    if (entry?.isIntersecting && hasMore.value && !pending.value) void load(page.value + 1, true);
  },
  { rootMargin: "600px" },
);

const navigate = async (): Promise<void> => {
  await router.push({ query: catalogQuery(route.query, filters.value) as LocationQueryRaw });
};

const toggle = (param: FilterParam, value: string): void => {
  toggleValue(param, value);
  void navigate();
};

const setYear = (from: string, to: string): void => {
  setYearValue(from, to);
  void navigate();
};

const reset = (): void => {
  void router.push({ query: resetCatalogQuery(route.query) as LocationQueryRaw });
};

const resetGroup = (param: FilterParam): void => {
  resetGroupValue(param);
  void navigate();
};

const resetHref = computed(() => {
  const qs = queryToString(resetCatalogQuery(route.query));
  return qs ? `/catalog?${qs}` : "/catalog";
});

useSeoMeta({
  title: text.nav.catalog,
  description: site.description,
  ogTitle: text.nav.catalog,
  ogDescription: site.description,
  ogLocale: "ru_RU",
});
</script>

<template>
  <div
    class="relative grid items-start gap-4 pb-10 desk:py-5 desk:pb-10 lg:grid-cols-[minmax(0,1fr)_280px]"
    data-catalog
  >
    <section class="min-w-0 bg-bg desk:overflow-hidden desk:rounded-md desk:bg-elevated">
      <CatalogToolbar :sort="sort" />
      <div class="px-4 pb-4" :class="pending && cards.length > 0 && 'opacity-60'">
        <div
          v-if="error && cards.length === 0"
          class="flex flex-col items-center gap-2 py-16 text-center"
        >
          <p class="text-ui text-muted">{{ text.states.loadFailed }}</p>
          <Button variant="ghost" @click="load(1, false)">{{ text.filters.retry }}</Button>
        </div>
        <CatalogGrid v-else-if="cards.length > 0" :cards="cards" :ranked="sort === 'top_rating'" />
        <CatalogEmpty v-else-if="!pending" :reset-href="resetHref" />
      </div>
      <div ref="sentinel" aria-hidden="true" />
    </section>

    <div
      class="pointer-events-none fixed inset-0 z-[250] bg-scrim-strong opacity-0 transition-opacity duration-200 ease-(--nw-ease) lg:hidden"
      :class="panelOpen && 'pointer-events-auto opacity-100'"
      @click="panelOpen = false"
    />

    <FilterMenu
      :genres="facets.data.value?.genres ?? []"
      :tags="facets.data.value?.tags ?? []"
      :countries="facets.data.value?.countries ?? []"
      :age-ratings="facets.data.value?.ageRatings ?? []"
      :formats="facets.data.value?.formats ?? []"
      :statuses="facets.data.value?.statuses ?? []"
      :selected="filters"
      :open="panelOpen"
      @update:open="panelOpen = $event"
      @toggle="toggle"
      @year="setYear"
      @reset="reset"
      @reset-group="resetGroup"
      @close="panelOpen = false"
    />
  </div>
</template>
