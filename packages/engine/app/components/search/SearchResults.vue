<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import { mediaUrl } from "../../../shared/lib/media-url";
import { formatLabel, text } from "../../../shared/lib/text";
import type { SearchItem, SearchState } from "../../composables/useSearch";
import Icon from "../Icon.vue";

defineProps<{ state: SearchState; items: SearchItem[]; hasMore: boolean }>();

const emit = defineEmits<{ more: []; retry: []; open: [item: SearchItem] }>();

const hrefFor = (item: SearchItem): string =>
  mediaUrl(item.key, item.titleOriginal, item.titleEnglish, item.title);

const metaFor = (item: SearchItem): string =>
  [formatLabel(item.format, text.kinds[item.kind as keyof typeof text.kinds]), item.year]
    .filter((value) => value !== null && value !== "")
    .join(", ");
</script>

<template>
  <div
    v-if="state === 'loading' && items.length === 0"
    class="mx-auto flex w-full max-w-4xl flex-col gap-1 px-4 py-2"
    aria-hidden="true"
  >
    <div v-for="index in 8" :key="index" class="flex items-center gap-3.5 rounded-sm px-2 py-2">
      <span
        class="block aspect-[var(--nw-poster-ratio)] w-14 shrink-0 animate-pulse rounded-[4px] bg-skeleton"
      />
      <span class="flex min-w-0 flex-1 flex-col gap-2">
        <span class="h-4 w-2/3 animate-pulse rounded-sm bg-skeleton-strong" />
        <span class="h-3 w-1/3 animate-pulse rounded-sm bg-skeleton-strong" />
      </span>
    </div>
  </div>

  <div
    v-else-if="state === 'error'"
    class="mx-auto flex min-h-[280px] w-full max-w-4xl flex-col items-center justify-center gap-3 px-4 py-10 text-center text-muted"
  >
    <p class="text-ui">{{ text.search.error }}</p>
    <button
      class="h-9 rounded-md px-4 text-ui font-medium text-accent-strong transition-colors hover:bg-surface-hover"
      type="button"
      @click="emit('retry')"
    >
      {{ text.filters.retry }}
    </button>
  </div>

  <div
    v-else-if="state === 'empty'"
    class="mx-auto flex min-h-[280px] w-full max-w-4xl flex-col items-center justify-center gap-3 px-4 py-10 text-center text-muted"
  >
    <Icon name="magnifier-linear" :size="32" class="opacity-50" />
    <p class="text-ui">{{ text.search.empty }}</p>
  </div>

  <div v-else-if="state === 'ready'" class="mx-auto flex w-full max-w-4xl flex-col gap-1 px-4 py-2">
    <NuxtLink
      v-for="item in items"
      :key="item.key"
      class="flex items-center gap-3.5 rounded-sm px-2 py-2 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none"
      :to="hrefFor(item)"
      data-result-row
      @click="emit('open', item)"
    >
      <span
        class="block aspect-[var(--nw-poster-ratio)] w-14 shrink-0 overflow-hidden rounded-[4px] bg-skeleton"
      >
        <img
          v-if="item.poster"
          class="size-full object-cover"
          :src="imageSrc(item.poster, 'thumb')"
          :data-fallback="imageSrc(item.posterOriginal, 'full')"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </span>
      <span class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="truncate text-subtitle font-semibold">{{ item.title }}</span>
        <span class="truncate text-meta text-muted">{{ metaFor(item) }}</span>
      </span>
    </NuxtLink>
    <button
      v-if="hasMore"
      class="mt-1 inline-flex w-fit items-center gap-1.5 px-2 py-1.5 text-meta font-medium text-muted transition-colors hover:text-ink"
      type="button"
      @click="emit('more')"
    >
      <Icon name="add-bold" :size="13" />
      {{ text.states.more }}
    </button>
  </div>
</template>
