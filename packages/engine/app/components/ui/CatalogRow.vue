<script setup lang="ts">
import { imageSrc } from "../../../shared/lib/image";
import { mediaUrl } from "../../../shared/lib/media-url";
import type { PosterItem } from "../../../shared/lib/poster-item";
import { formatLabel, text } from "../../../shared/lib/text";
import AgeBadge from "./AgeBadge.vue";
import RatingBadge from "./RatingBadge.vue";
import RankBadge from "./RankBadge.vue";

const props = defineProps<{ card: PosterItem; rank?: number }>();

const href = computed(() =>
  mediaUrl(props.card.key, props.card.titleOriginal, props.card.titleEnglish, props.card.title),
);
const meta = computed(() =>
  [formatLabel(props.card.format, text.kinds[props.card.kind]), props.card.year ? String(props.card.year) : null]
    .filter(Boolean)
    .join(", "),
);
</script>

<template>
  <li
    class="flex gap-3 px-0 py-3 desk:gap-4 desk:px-1 desk:py-4"
    :data-key="card.key"
    :data-kind="card.kind"
    :data-title="card.title"
  >
    <NuxtLink
      class="relative block w-[88px] shrink-0 overflow-hidden rounded-sm bg-skeleton desk:w-[150px] desk:rounded-poster"
      :to="href"
    >
      <img
        v-if="card.poster"
        class="aspect-[5/7] w-full object-cover"
        :src="imageSrc(card.poster, 'card')"
        :data-fallback="imageSrc(card.posterOriginal, 'full')"
        alt=""
        width="150"
        height="210"
        loading="lazy"
        decoding="async"
      />
      <div v-else class="aspect-[5/7] w-full" />
      <span v-if="rank !== undefined" class="absolute top-1.5 left-1.5">
        <RankBadge :rank="rank" />
      </span>
    </NuxtLink>

    <div class="flex min-w-0 flex-1 flex-col">
      <NuxtLink
        class="text-ui font-medium text-ink transition-colors hover:text-accent-strong"
        :to="href"
      >
        {{ card.title }}
      </NuxtLink>
      <p v-if="meta" class="mt-1 truncate text-caption text-faint">{{ meta }}</p>
      <div v-if="card.rating > 0 || card.ageRating" class="mt-2 flex flex-wrap items-center gap-1.5">
        <RatingBadge v-if="card.rating > 0" :rating="card.rating" />
        <AgeBadge v-if="card.ageRating" :label="card.ageRating" compact />
      </div>
      <p v-if="card.genresRu.length > 0" class="mt-2 line-clamp-2 text-caption text-faint">
        {{ card.genresRu.slice(0, 5).join(", ") }}
      </p>
      <p
        v-if="card.description"
        class="mt-2 line-clamp-3 text-meta leading-relaxed text-muted max-lg:hidden"
      >
        {{ card.description }}
      </p>
    </div>
  </li>
</template>
