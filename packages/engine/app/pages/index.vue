<script setup lang="ts">
import type { HomeData } from "../../shared/data/types";
import { mediaUrl } from "../../shared/lib/media-url";
import { text } from "../../shared/lib/text";
import type { HomeBlock } from "../types/module";
import Button from "../components/ui/Button.vue";
import CalendarWidget from "../components/ui/CalendarWidget.vue";
import CollectionsWidget from "../components/ui/CollectionsWidget.vue";
import NewsBanner from "../components/ui/NewsBanner.vue";
import Panel from "../components/ui/Panel.vue";
import PopularList from "../components/ui/PopularList.vue";
import PosterRail from "../components/ui/PosterRail.vue";
import SkeletonRail from "../components/ui/SkeletonRail.vue";

const site = useSite();
const { data, error, refresh } = await useFetch<HomeData>("/api/home", {
  query: { site: site.apiSite },
  key: `home-${site.id}`,
});

const block = <T extends HomeBlock["type"]>(
  type: T,
): Extract<HomeBlock, { type: T }> | undefined =>
  site.home.find((item): item is Extract<HomeBlock, { type: T }> => item.type === type);

const updates = block("updates");
const recent = block("recent");
const popular = block("popular");
const collections = block("collections");

const updateCards = computed(() =>
  (data.value?.recent ?? []).map((card) => {
    const season = card.lastSeason ?? null;
    const episode =
      card.lastSeasonEpisode ??
      card.addedFrom ??
      card.addedTo ??
      card.firstEpisode ??
      card.lastEpisode ??
      null;
    if (episode === null || episode <= 0) return card;
    const path = mediaUrl(card.key, card.titleOriginal, card.titleEnglish, card.title);
    const params = new URLSearchParams();
    if (season !== null && season > 0 && site.id !== "anime") params.set("season", String(season));
    params.set("episode", String(episode));
    return { ...card, href: `/watch${path}?${params.toString()}#player` };
  }),
);

const recentCards = computed(() => data.value?.recent ?? []);
const popularItems = computed(() =>
  data.value && data.value.popular.length > 0 ? data.value.popular : null,
);
const collectionItems = computed(() =>
  data.value && data.value.collections.length > 0 ? data.value.collections : null,
);

useSeoMeta({
  title: site.title,
  description: site.description,
  ogTitle: site.title,
  ogDescription: site.description,
  ogLocale: "ru_RU",
});
</script>

<template>
  <div class="flex flex-col gap-3 py-2 pb-5">
    <div
      v-if="error"
      class="mx-auto flex w-full max-w-panels items-center justify-between gap-3 rounded-md bg-elevated px-4 py-3"
    >
      <p class="text-ui text-muted">{{ text.filters.failed }}</p>
      <Button variant="ghost" @click="refresh()">{{ text.filters.retry }}</Button>
    </div>

    <Panel
      v-if="updates"
      tone="light"
      :title="updates.title"
      icon="refresh-bold"
      :href="updates.href"
      class="mx-auto w-full max-w-panels max-desk:-mt-5"
    >
      <PosterRail
        v-if="recentCards.length > 0"
        :cards="updateCards.slice(0, updates.limit)"
        show-kind
        :show-rating="false"
      />
      <SkeletonRail v-else />
    </Panel>

    <Panel
      v-if="recent"
      tone="light"
      :title="recent.title"
      icon="refresh-bold"
      class="mx-auto w-full max-w-panels"
      :class="!updates && 'max-desk:-mt-5'"
    >
      <PosterRail
        v-if="recentCards.length > 0"
        :cards="updateCards.slice(0, recent.limit)"
        show-kind
        :show-rating="false"
      />
      <SkeletonRail v-else />
    </Panel>

    <div
      class="mx-auto grid w-full max-w-panels grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <Panel
        tone="light"
        class="min-w-0 max-desk:order-3"
        :title="popular?.title ?? text.home.popular"
        icon="fire-bold"
        :href="popular?.href ?? '/catalog?sort=popular'"
      >
        <div
          class="flex min-h-0 flex-1 flex-col lg:overflow-y-auto lg:pr-1 [scrollbar-color:var(--color-line-strong)_transparent] [scrollbar-width:thin]"
        >
          <PopularList :items="popularItems" :limit="popular?.limit ?? 8" />
        </div>
      </Panel>

      <div class="flex min-w-0 flex-col gap-3 max-desk:contents">
        <Panel
          plain-mobile
          class="min-w-0 max-desk:order-1"
          :title="text.home.calendar"
          icon="calendar-bold"
          href="/calendar"
        >
          <CalendarWidget :episodes="data?.episodes ?? null" />
        </Panel>

        <Panel
          plain-mobile
          class="min-w-0 max-desk:order-4"
          :title="collections?.title ?? text.nav.collections"
          icon="bookmark-square-bold"
          :href="collections?.href ?? '/collections'"
        >
          <CollectionsWidget :collections="collectionItems" />
        </Panel>

        <div class="min-w-0 max-desk:order-2">
          <NewsBanner />
        </div>
      </div>
    </div>
  </div>
</template>
