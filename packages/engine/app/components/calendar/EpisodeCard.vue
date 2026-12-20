<script setup lang="ts">
import type { EpisodeItem } from "../../../shared/data/types";
import { imageSrc } from "../../../shared/lib/image";
import { mediaUrl } from "../../../shared/lib/media-url";
import { text } from "../../../shared/lib/text";

defineProps<{ episode: EpisodeItem }>();
</script>

<template>
  <li class="group/card min-w-0">
    <NuxtLink class="block" :to="mediaUrl(episode.key, episode.title)">
      <div class="relative overflow-hidden rounded-sm bg-skeleton desk:rounded-poster">
        <img
          v-if="episode.poster"
          class="aspect-[5/7] w-full object-cover transition-opacity group-hover/card:opacity-90"
          :src="imageSrc(episode.poster, 'thumb')"
          :data-fallback="imageSrc(episode.posterOriginal, 'full')"
          alt=""
          width="200"
          height="280"
          loading="lazy"
          decoding="async"
        />
        <div v-else class="aspect-[5/7] w-full" />

        <span
          v-if="episode.finale"
          class="absolute top-1 left-1 rounded-[4px] bg-finale/15 px-[5px] py-[2px] text-meta font-medium whitespace-nowrap text-finale select-none desk:top-1.5 desk:left-1.5"
          :title="text.calendar.seasonFinale"
        >
          {{ text.calendar.finale }}
        </span>

        <span
          v-if="episode.time"
          class="absolute bottom-1 left-1 rounded-[5px] bg-overlay px-[7px] py-[3px] text-caption leading-[1.25] font-medium whitespace-nowrap text-on-overlay select-none desk:bottom-1.5 desk:left-1.5"
          :title="`${text.calendar.releaseTime} ${episode.time}`"
        >
          <span class="max-desk:hidden">{{ text.calendar.releaseTime }} </span>
          {{ episode.time }}
        </span>
      </div>
      <p class="line-clamp-2 pt-1.5 text-caption leading-[1.3] font-medium text-ink desk:text-ui">
        {{ episode.title }}
      </p>
      <p class="truncate pt-0.5 text-micro text-faint desk:text-caption">{{ episode.label }}</p>
    </NuxtLink>
  </li>
</template>
