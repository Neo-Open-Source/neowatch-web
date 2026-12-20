<script setup lang="ts">
import { imageSrc } from "../../shared/lib/image";
import { mediaUrl } from "../../shared/lib/media-url";
import type { PosterItem } from "../../shared/lib/poster-item";
import { formatLabel, text } from "../../shared/lib/text";
import RatingBadge from "./ui/RatingBadge.vue";
import RankBadge from "./ui/RankBadge.vue";

const props = withDefaults(
  defineProps<{
    card: PosterItem;
    priority?: boolean;
    showKind?: boolean;
    badge?: string;
    rank?: number;
    showRating?: boolean;
    showBadge?: boolean;
    showFavorite?: boolean;
    href?: string;
  }>(),
  {
    priority: false,
    showKind: false,
    showRating: true,
    showBadge: true,
    showFavorite: true,
  },
);

const cardRank = computed(() => props.rank ?? props.card.rank);
const cardBadge = computed(() =>
  props.showBadge ? (props.card.badge ?? props.badge) : undefined,
);
const href = computed(
  () =>
    props.href ??
    mediaUrl(
      props.card.key,
      props.card.titleOriginal,
      props.card.titleEnglish,
      props.card.title,
    ),
);
const meta = computed(() =>
  props.showKind
    ? [
        formatLabel(props.card.format, text.kinds[props.card.kind]),
        props.card.year ? String(props.card.year) : "",
      ]
        .filter(Boolean)
        .join(" ")
    : props.card.year
      ? String(props.card.year)
      : "",
);
</script>

<template>
  <li class="group/card relative min-w-0 [contain-intrinsic-size:auto_280px] [content-visibility:auto]">
    <div class="relative overflow-hidden rounded-sm bg-skeleton desk:rounded-poster">
      <NuxtLink class="block" :to="href">
        <img
          v-if="card.poster"
          class="aspect-[5/7] w-full object-cover transition-[opacity,transform] duration-300 group-hover/card:scale-[1.04] group-hover/card:opacity-90"
          :src="imageSrc(card.poster, 'card')"
          :data-fallback="imageSrc(card.posterOriginal, 'full')"
          alt=""
          width="200"
          height="280"
          :loading="priority ? 'eager' : 'lazy'"
          :fetchpriority="priority ? 'high' : undefined"
          decoding="async"
        />
        <div v-else class="aspect-[5/7] w-full" />

        <span
          v-if="(showRating && card.rating > 0) || cardRank !== undefined"
          class="absolute top-1.5 left-1.5 flex items-center gap-1"
        >
          <RatingBadge v-if="showRating && card.rating > 0" :rating="card.rating" solid />
          <RankBadge v-if="cardRank !== undefined" :rank="cardRank" :plain="card.plainRank" />
        </span>

        <span
          v-if="cardBadge"
          class="absolute bottom-1.5 left-1.5 rounded-[5px] bg-black/65 px-[7px] py-[3px] text-meta leading-[1.25] font-medium whitespace-pre-line text-white select-none"
        >
          {{ cardBadge }}
        </span>
      </NuxtLink>
    </div>

    <NuxtLink
      class="mt-1.5 block text-caption leading-[1.3] font-medium text-ink transition-colors group-hover/card:text-accent-strong desk:mt-2 desk:text-ui"
      :to="href"
    >
      <span class="line-clamp-2">{{ card.title }}</span>
    </NuxtLink>

    <p v-if="meta" class="mt-0.5 truncate text-caption text-muted">{{ meta }}</p>
  </li>
</template>
