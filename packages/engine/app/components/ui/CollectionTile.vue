<script setup lang="ts">
import type { CollectionSummary } from "../../../shared/data/types";
import { imageSrc } from "../../../shared/lib/image";

defineProps<{ collection: CollectionSummary | null }>();
</script>

<template>
  <NuxtLink
    v-if="collection"
    class="@container flex flex-col overflow-hidden rounded-md bg-elevated px-3 pt-2.5 pb-2 transition-colors hover:bg-surface-hover desk:bg-bg desk:px-3 desk:pt-3 desk:pb-2.5"
    :to="`/collections/${collection.slug}`"
  >
    <span
      class="line-clamp-2 min-h-[34px] text-center text-meta leading-[1.25] font-semibold desk:min-h-[42px] desk:text-subtitle desk:leading-[1.3]"
    >
      {{ collection.title }}
    </span>
    <span class="relative mt-auto -mb-2 block h-[32cqw] overflow-hidden desk:-mb-2.5">
      <img
        v-for="(cover, index) in collection.covers.slice(0, 3)"
        :key="index"
        class="absolute top-0 aspect-[5/7] w-[36cqw] rounded-sm border border-line bg-elevated object-cover shadow-small"
        :class="[
          index === 0 && 'left-[5%] translate-y-[10%] -rotate-12',
          index === 1 && 'left-1/2 z-10 -translate-x-1/2 shadow-panel',
          index === 2 && 'right-[5%] translate-y-[10%] rotate-12',
        ]"
        :src="imageSrc(cover, 'card')"
        :data-fallback="imageSrc(collection.coversOriginal?.[index], 'full')"
        alt=""
        width="160"
        height="224"
        loading="lazy"
        decoding="async"
      />
    </span>
  </NuxtLink>
  <div
    v-else
    class="@container flex flex-col overflow-hidden rounded-md bg-elevated px-3 pt-2.5 pb-2 desk:bg-bg desk:px-3 desk:pt-3 desk:pb-2.5"
    aria-hidden="true"
  >
    <span class="flex min-h-[34px] items-start justify-center desk:min-h-[42px]">
      <span class="mt-1 h-4 w-4/5 animate-pulse rounded-sm bg-skeleton-strong desk:h-[18px]" />
    </span>
    <span class="relative mt-1 block h-[32cqw] overflow-hidden -mb-2 desk:-mb-2.5">
      <span
        class="absolute top-0 left-[5%] aspect-[5/7] w-[36cqw] translate-y-[10%] -rotate-12 animate-pulse rounded-sm bg-skeleton"
      />
      <span
        class="absolute top-0 left-1/2 aspect-[5/7] w-[36cqw] -translate-x-1/2 animate-pulse rounded-sm bg-skeleton-strong shadow-small"
      />
      <span
        class="absolute top-0 right-[5%] aspect-[5/7] w-[36cqw] translate-y-[10%] rotate-12 animate-pulse rounded-sm bg-skeleton"
      />
    </span>
  </div>
</template>
