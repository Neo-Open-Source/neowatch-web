<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import { mediaUrl } from "../../../shared/lib/media-url";
import type { PosterItem } from "../../../shared/lib/poster-item";
import { formatLabel, text } from "../../../shared/lib/text";
import AgeBadge from "./AgeBadge.vue";
import RatingBadge from "./RatingBadge.vue";

withDefaults(defineProps<{ items: PosterItem[] | null; limit?: number }>(), { limit: 8 });
</script>

<template>
  <ul v-if="items" class="flex flex-col gap-0.5">
    <li v-for="item in items.slice(0, limit)" :key="item.key">
      <NuxtLink
        class="flex items-center gap-3.5 rounded-md p-2 transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-strong"
        :to="mediaUrl(item.key, item.titleOriginal, item.titleEnglish, item.title)"
      >
        <img
          v-if="item.poster"
          class="aspect-[var(--nw-poster-ratio)] w-[76px] shrink-0 rounded-sm object-cover"
          :src="imageSrc(item.poster, 'thumb')"
          :data-fallback="imageSrc(item.posterOriginal, 'full')"
          alt=""
          width="76"
          height="106"
          loading="lazy"
          decoding="async"
        />
        <span v-else class="aspect-[var(--nw-poster-ratio)] w-[76px] shrink-0 rounded-sm bg-skeleton" />
        <span class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="line-clamp-1 text-ui leading-[1.3] font-semibold text-ink" :title="item.title">
            {{ item.title }}
          </span>
          <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-meta text-muted">
            <span class="font-medium whitespace-nowrap text-muted">
              {{ formatLabel(item.format, text.kinds[item.kind]) }}
            </span>
            <span v-if="item.year">{{ item.year }}</span>
            <RatingBadge v-if="item.rating > 0" :rating="item.rating" />
            <AgeBadge v-if="item.ageRating" :label="item.ageRating" compact />
          </span>
          <span v-if="item.genresRu.length > 0" class="truncate text-meta text-faint">
            {{ item.genresRu.slice(0, 5).join(", ") }}
          </span>
        </span>
      </NuxtLink>
    </li>
  </ul>
  <ul v-else class="flex flex-col gap-0.5" aria-hidden="true">
    <li v-for="index in 6" :key="index" class="flex items-center gap-3.5 p-2">
      <span class="aspect-[var(--nw-poster-ratio)] w-[76px] shrink-0 animate-pulse rounded-sm bg-skeleton" />
      <span class="flex min-w-0 flex-1 flex-col gap-1.5">
        <span class="h-4 w-3/5 animate-pulse rounded-sm bg-skeleton" />
        <span class="h-[18px] w-28 animate-pulse rounded-sm bg-skeleton" />
        <span class="h-3.5 w-2/5 animate-pulse rounded-sm bg-skeleton" />
      </span>
    </li>
  </ul>
</template>
