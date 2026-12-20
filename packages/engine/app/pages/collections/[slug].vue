<script setup lang="ts">
import type { PosterItem } from "../../../shared/lib/poster-item";
import { text } from "../../../shared/lib/text";
import CollectionAboutDialog from "../../components/collections/CollectionAboutDialog.vue";
import Icon from "../../components/Icon.vue";
import CatalogGrid from "../../components/ui/CatalogGrid.vue";

interface CollectionResponse {
  label: string;
  description: string;
  cards: PosterItem[];
}

const site = useSite();
const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));

const { data, error } = await useFetch<CollectionResponse>(
  () => `/api/collections/${encodeURIComponent(slug.value)}`,
  { query: { site: site.apiSite } },
);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode ?? 500,
    statusMessage: error.value.statusMessage,
  });
}

watch(error, (value) => {
  if (!value) return;
  showError({ statusCode: value.statusCode ?? 500, statusMessage: value.statusMessage });
});

const aboutOpen = ref(false);

useHead({
  title: computed(() => data.value?.label ?? site.title),
});
</script>

<template>
  <div v-if="data" class="pb-10 desk:py-5">
    <nav
      class="flex items-center gap-2 px-4 pt-1 pb-2 text-meta text-faint desk:px-1 desk:pt-0 desk:pb-3"
      :aria-label="text.nav.breadcrumbs"
    >
      <NuxtLink class="transition-colors hover:text-ink" to="/collections">
        {{ text.nav.collections }}
      </NuxtLink>
      <span aria-hidden="true">/</span>
      <span class="truncate text-muted">{{ data.label }}</span>
    </nav>

    <section class="bg-bg desk:overflow-hidden desk:rounded-md desk:bg-elevated">
      <div
        class="relative flex items-center gap-2 px-4 pb-3 desk:h-11 desk:justify-center desk:pb-0"
      >
        <Icon name="bookmark-square-bold" :size="20" class="shrink-0 text-accent" />
        <h1
          class="min-w-0 flex-1 truncate text-2xl leading-none font-bold desk:flex-none desk:text-heading"
        >
          {{ data.label }}
        </h1>
        <button
          v-if="data.description"
          class="grid size-8 shrink-0 place-items-center rounded-sm text-faint transition-colors hover:bg-surface-hover hover:text-ink desk:absolute desk:top-1/2 desk:right-3 desk:-translate-y-1/2"
          type="button"
          aria-haspopup="dialog"
          :aria-label="text.detail.collectionAbout"
          @click="aboutOpen = true"
        >
          <Icon name="info-circle-bold" :size="18" />
        </button>
      </div>

      <div class="px-4 pb-4">
        <CatalogGrid :cards="data.cards" />
      </div>
    </section>
  </div>

  <CollectionAboutDialog
    v-if="data && data.description"
    v-model:open="aboutOpen"
    :description="data.description"
  />
</template>
