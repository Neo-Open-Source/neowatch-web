<script setup lang="ts">
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import WatchEpisodeNav from "./WatchEpisodeNav.vue";

const props = defineProps<{
  slug: string;
  season: number | null;
  episode: number | null;
  episodeNumbers: number[];
  currentTrackLabel: string;
  currentSourceLabel: string;
}>();

const { toggle } = useWatchPanel();

const showEpisode = computed(() => props.episodeNumbers.length > 1);
</script>

<template>
  <div class="flex items-center gap-2 border-b border-line bg-elevated px-3 py-2 lg:hidden">
    <WatchEpisodeNav
      :slug="slug"
      :season="season"
      :episode="episode"
      :episodes="episodeNumbers"
      variant="prev"
    />
    <button
      class="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-sm bg-surface px-3 text-start transition-colors hover:bg-surface-hover"
      type="button"
      aria-controls="watch-sources-panel"
      @click="toggle"
    >
      <span class="min-w-0 flex-1">
        <span class="block truncate text-ui font-semibold text-ink">{{ currentTrackLabel }}</span>
        <span class="mt-0.5 flex items-center gap-1 text-caption text-muted">
          <template v-if="showEpisode">
            <span class="truncate">{{ `${text.watch.episode} ${episode ?? episodeNumbers[0] ?? 1}` }}</span>
            <span class="text-faint">·</span>
          </template>
          <span class="truncate">{{ currentSourceLabel }}</span>
        </span>
      </span>
      <Icon name="list-bold" :size="16" class="shrink-0 text-faint" />
    </button>
    <WatchEpisodeNav
      :slug="slug"
      :season="season"
      :episode="episode"
      :episodes="episodeNumbers"
      variant="next"
    />
  </div>
</template>
