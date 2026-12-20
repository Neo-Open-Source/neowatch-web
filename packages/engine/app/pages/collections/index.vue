<script setup lang="ts">
import { useIntersectionObserver } from "@vueuse/core";
import type { CollectionSummary } from "../../../shared/data/types";
import { text } from "../../../shared/lib/text";
import CollectionSearch from "../../components/collections/CollectionSearch.vue";
import Icon from "../../components/Icon.vue";
import CollectionTile from "../../components/ui/CollectionTile.vue";

interface CollectionsResponse {
  collections: CollectionSummary[];
  nextOffset: number | null;
}

const site = useSite();
const route = useRoute();
const offsetParam = typeof route.query.offset === "string" ? route.query.offset : undefined;

const { data } = await useFetch<CollectionsResponse>("/api/collections", {
  query: { site: site.apiSite, ...(offsetParam ? { offset: offsetParam } : {}) },
  key: `collections-${site.id}-${offsetParam ?? "0"}`,
});

const collections = ref<CollectionSummary[]>(data.value?.collections ?? []);
const initialNextOffset = data.value?.nextOffset;
const offset = ref<string>(
  initialNextOffset === null || initialNextOffset === undefined ? "" : String(initialNextOffset),
);
const query = ref("");
const loading = ref(false);
const showSkeletons = ref(false);
const controller = new AbortController();

let skeletonTimer: ReturnType<typeof setTimeout> | undefined;
let stopObserver: () => void = () => {};

const startSkeletons = (): void => {
  skeletonTimer = setTimeout(() => {
    showSkeletons.value = true;
  }, 140);
};

const stopSkeletons = (): void => {
  if (skeletonTimer !== undefined) clearTimeout(skeletonTimer);
  skeletonTimer = undefined;
  showSkeletons.value = false;
};

async function loadMore(): Promise<void> {
  if (loading.value || offset.value === "") return;
  loading.value = true;
  startSkeletons();
  try {
    const response = await $fetch<CollectionsResponse>("/api/collections", {
      query: { site: site.apiSite, offset: offset.value },
      signal: controller.signal,
    });
    collections.value = [...collections.value, ...response.collections];
    offset.value = response.nextOffset === null ? "" : String(response.nextOffset);
    if (response.collections.length === 0 || offset.value === "") stopObserver();
  } catch {
    stopObserver();
  } finally {
    stopSkeletons();
    loading.value = false;
  }
}

const sentinel = ref<HTMLElement | null>(null);

const { stop } = useIntersectionObserver(
  sentinel,
  ([entry]) => {
    if (entry?.isIntersecting) void loadMore();
  },
  { rootMargin: "600px" },
);

stopObserver = stop;

onScopeDispose(() => {
  stopObserver();
  controller.abort();
  stopSkeletons();
});

const searching = computed(() => query.value.trim() !== "");

const filtered = computed(() => {
  const value = query.value.trim().toLocaleLowerCase("ru");
  if (value === "") return collections.value;
  return collections.value.filter((item) =>
    item.title.toLocaleLowerCase("ru").includes(value),
  );
});

const emptyVisible = computed(() => searching.value && filtered.value.length === 0);

useHead({ title: text.nav.collections });
</script>

<template>
  <div class="pb-10 desk:py-5">
    <section class="bg-bg desk:overflow-hidden desk:rounded-md desk:bg-elevated">
      <div class="relative hidden h-14 items-center justify-center gap-2 px-4 desk:flex">
        <Icon name="bookmark-square-bold" :size="20" class="text-accent" />
        <h1 class="text-heading font-bold">{{ text.nav.collections }}</h1>
        <div class="absolute top-1/2 right-5 flex -translate-y-1/2 items-center gap-4">
          <CollectionSearch v-model="query" />
        </div>
      </div>

      <div
        class="grid grid-cols-2 gap-2.5 px-4 pt-1 pb-4 desk:gap-3 desk:pt-2 desk:grid-cols-2 lg:grid-cols-3"
        data-collections-grid
        :aria-busy="loading || undefined"
      >
        <template v-if="collections.length > 0">
          <CollectionTile
            v-for="collection in filtered"
            :key="collection.slug"
            :collection="collection"
          />
          <CollectionTile
            v-for="index in showSkeletons ? 6 : 0"
            :key="`skeleton-${index}`"
            :collection="null"
            :class="searching && 'hidden'"
            data-loading=""
          />
        </template>
        <template v-else>
          <CollectionTile
            v-for="index in 9 + (showSkeletons ? 6 : 0)"
            :key="index"
            :collection="null"
            :class="searching && 'hidden'"
          />
        </template>
      </div>

      <p class="px-4 pb-4 text-meta text-faint" data-collections-empty v-show="emptyVisible">
        {{ text.home.collectionsEmpty }}
      </p>
      <div ref="sentinel" data-collections-sentinel :data-offset="offset" aria-hidden="true" />
    </section>
  </div>
</template>
