<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import RatingBadge from "../ui/RatingBadge.vue";

defineProps<{
  title: string;
  meta: string;
  rating: number;
  votes: string;
  poster?: string | undefined;
  slug: string;
}>();
</script>

<template>
  <header class="flex h-16 shrink-0 items-center gap-2.5 bg-elevated px-3 sm:gap-3 sm:px-5">
    <NuxtLink
      class="grid size-8 shrink-0 place-items-center text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-line-strong"
      :to="`/${slug}`"
      :aria-label="text.watch.back"
    >
      <Icon name="arrow-left-linear" :size="19" />
    </NuxtLink>
    <img
      v-if="poster"
      class="aspect-[2/3] h-12 shrink-0 bg-skeleton object-cover"
      :src="imageSrc(poster, 'detail')"
      alt=""
      width="32"
      height="48"
      decoding="async"
    />
    <div class="min-w-0 flex-1">
      <h1 class="truncate text-ui leading-snug font-semibold text-ink sm:text-subtitle">{{ title }}</h1>
      <p class="truncate text-caption text-muted">{{ meta }}</p>
    </div>
    <div class="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <slot />
      <RatingBadge :rating="rating" />
      <span class="hidden items-center text-meta leading-none text-muted sm:inline-flex">{{ votes }}</span>
    </div>
  </header>
</template>
