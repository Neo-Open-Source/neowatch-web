<script setup lang="ts">
import type { DetailRelated } from "../../../shared/data/types";
import { imageSrc } from "../../../shared/lib/image";
import Panel from "../ui/Panel.vue";

withDefaults(
  defineProps<{
    title: string;
    icon: string;
    items: DetailRelated[];
    plainMobile?: boolean | undefined;
  }>(),
  { plainMobile: false },
);
</script>

<template>
  <Panel :title="title" :icon="icon" class="mt-5" :plain-mobile="plainMobile">
    <ul class="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-x-3 sm:gap-y-4">
      <li v-for="(item, index) in items" :key="`${item.href}-${index}`" class="group/card min-w-0">
        <NuxtLink class="block select-none" :to="item.href">
          <div class="relative overflow-hidden rounded-poster bg-skeleton">
            <img
              v-if="item.poster"
              class="aspect-[5/7] w-full object-cover transition-opacity group-hover/card:opacity-90"
              :src="imageSrc(item.poster, 'card')"
              :data-fallback="imageSrc(item.posterOriginal, 'full')"
              alt=""
              width="200"
              height="280"
              loading="lazy"
              decoding="async"
            />
            <div v-else class="aspect-[5/7] w-full" />
            <span
              class="absolute bottom-1.5 left-1.5 max-w-[calc(100%-12px)] truncate rounded-sm bg-overlay px-1.5 py-0.5 text-caption font-medium text-on-overlay"
            >
              {{ item.badge }}
            </span>
          </div>
          <p class="line-clamp-2 pt-1.5 text-sm font-medium leading-snug text-ink">{{ item.name }}</p>
          <p class="pt-0.5 text-caption text-muted">{{ item.meta }}</p>
        </NuxtLink>
      </li>
    </ul>
  </Panel>
</template>
