<script setup lang="ts">
import type { WatchPage } from "../../../shared/lib/watch/page";
import WatchEpisodeNav from "./WatchEpisodeNav.vue";
import WatchEpisodes from "./WatchEpisodes.vue";
import WatchHeader from "./WatchHeader.vue";
import WatchPlayer from "./WatchPlayer.vue";
import WatchSourceBar from "./WatchSourceBar.vue";
import WatchSources from "./WatchSources.vue";

const props = defineProps<WatchPage>();

const { open, mobile } = useWatchPanel();
const panelCookie = useCookie<string | null>("nw_watch_panel", {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax",
});

if (panelCookie.value === "hidden") open.value = false;

onMounted(() => {
  if (mobile.value) open.value = false;
  else open.value = panelCookie.value !== "hidden";
});

watch(open, (value) => {
  if (import.meta.client && !mobile.value) panelCookie.value = value ? "shown" : "hidden";
});

const {
  player,
  selectedTrack,
  activeSource,
  kind,
  currentTrackLabel,
  currentSourceLabel,
  selectTrack,
  selectSource,
  setKind,
} = useWatchSources(props.providers, props.tracks);

// No sources means no panel (and no empty column).
const hasSources = computed(() => props.providers.length > 0 || props.tracks.length > 0);
</script>

<template>
  <div
    class="flex flex-col"
    data-watch-view
    :data-media-id="slug"
    :data-watch-playing-season="season ?? undefined"
    :data-watch-playing-episode="episode ?? undefined"
  >
    <WatchHeader
      :title="title"
      :meta="meta"
      :rating="rating"
      :votes="votes"
      :poster="poster"
      :slug="slug"
    >
      <WatchEpisodeNav
        :slug="slug"
        :season="season"
        :episode="episode"
        :episodes="episodeNumbers"
        variant="header"
      />
    </WatchHeader>

    <div
      class="relative grid grid-cols-1 lg:transition-[grid-template-columns] lg:duration-(--nw-duration-base) lg:ease-(--nw-ease)"
      :class="
        open && hasSources
          ? 'lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]'
          : 'lg:grid-cols-[minmax(0,1fr)_0px] xl:grid-cols-[minmax(0,1fr)_0px]'
      "
    >
      <div class="relative grid content-start justify-items-center bg-black">
        <WatchPlayer :player="player" />
      </div>
      <WatchSources
        v-if="hasSources"
        :providers="providers"
        :tracks="tracks"
        :selected-track="selectedTrack"
        :active-source="activeSource"
        :kind="kind"
        @select-track="selectTrack"
        @select-source="selectSource"
        @select-kind="setKind"
      />
    </div>

    <WatchSourceBar
      :slug="slug"
      :season="season"
      :episode="episode"
      :episode-numbers="episodeNumbers"
      :current-track-label="currentTrackLabel"
      :current-source-label="currentSourceLabel"
    />

    <WatchEpisodes
      v-if="episodes.length > 1"
      :episodes="episodes"
      :slug="slug"
      :season="season"
      :seasons="seasons"
      :current="episode"
      :total="episodesTotal"
      :next="episodesNext"
    />
  </div>
</template>
