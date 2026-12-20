<script setup lang="ts">
import type { DetailData } from "../../../shared/data/types";
import {
  clearEntry,
  entryFrom,
  entryStatusOptions,
  type Entry,
} from "../../../shared/lib/detail/entry";
import { text } from "../../../shared/lib/text";
import Icon from "../Icon.vue";
import CommentsDialog from "./CommentsDialog.vue";
import EntryDialog from "./EntryDialog.vue";
import SidebarActions from "./SidebarActions.vue";
import SidebarInfo from "./SidebarInfo.vue";
import SidebarNames from "./SidebarNames.vue";
import SidebarPlans from "./SidebarPlans.vue";
import SidebarPoster from "./SidebarPoster.vue";

const props = defineProps<{
  title: string;
  titleOriginal?: string | null | undefined;
  slug: string;
  poster?: string | undefined;
  posterOriginal?: string | undefined;
  rating: number;
  totalEpisodes?: number | undefined;
  entry: DetailData["entry"];
  info: [string, string][];
  names: DetailData["names"];
}>();

const site = useSite();
const statuses = entryStatusOptions();
const entry = reactive<Entry>(entryFrom(props.entry));

const cjk = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;
const alternatives = computed(() =>
  props.names.alternatives.filter(
    (name) =>
      name && name !== props.title && name !== props.titleOriginal && !cjk.test(name),
  ),
);
const hasNames = computed(
  () =>
    alternatives.value.length > 0 ||
    props.names.en !== "" ||
    props.names.uk !== "" ||
    props.names.original !== "",
);

const namesOpen = ref(false);
const entryOpen = ref(false);
const commentsOpen = ref(false);

const progress = computed(() =>
  site.features.watchProgress && (props.totalEpisodes ?? 0) > 0
    ? `${entry.eps} / ${props.totalEpisodes}`
    : "",
);

const saveEntry = (value: Entry): void => {
  Object.assign(entry, value);
};
</script>

<template>
  <aside
    class="relative z-10 min-w-0 max-desk:px-4"
    data-detail-entry
    :data-total="totalEpisodes ?? 0"
    :data-entry-status="entry.status ?? ''"
    :data-entry-eps="entry.eps"
    :data-entry-score="entry.score"
  >
    <SidebarPoster
      :title="title"
      :poster="poster"
      :poster-original="posterOriginal"
      :rating="rating"
    />

    <header class="flex items-start justify-between gap-3 px-1 pt-3 pb-1 desk:hidden">
      <div class="min-w-0">
        <h1 class="text-heading font-bold text-ink">{{ title }}</h1>
        <p v-if="titleOriginal" class="pt-1 text-meta text-muted">{{ titleOriginal }}</p>
      </div>
      <div class="shrink-0 pt-1">
        <slot name="ratings" />
      </div>
    </header>

    <button
      v-if="hasNames"
      class="flex w-full items-center justify-between gap-3 px-1 pt-1 text-start text-ui text-muted desk:hidden"
      type="button"
      data-names-button
      @click="namesOpen = true"
    >
      <span>{{ text.detail.altNames }}</span>
      <span class="inline-flex shrink-0 items-center gap-1 text-accent-text">
        {{ text.detail.moreNames }}
        <Icon name="alt-arrow-right-linear" :size="14" />
      </span>
    </button>

    <div class="mt-3 rounded-md bg-elevated shadow-card">
      <SidebarActions
        v-if="site.features.account"
        :favorite="entry.favorite"
        @favorite="entry.favorite = !entry.favorite"
        @edit="entryOpen = true"
        @comments="commentsOpen = true"
      />
      <NuxtLink
        v-if="site.features.watch"
        class="flex h-11 w-full items-center justify-center gap-2 rounded-t-md text-ui font-semibold text-accent-text transition-colors hover:bg-surface-hover"
        :to="`/watch/${slug}#player`"
        data-watch-button
      >
        <Icon name="play-bold" :size="15" class="shrink-0" />
        <span>{{ text.detail.watch }}</span>
        <span v-if="progress" class="text-ui font-medium" data-watch-progress>{{ progress }}</span>
      </NuxtLink>
      <SidebarPlans
        :statuses="statuses"
        :status="entry.status"
        @update:status="entry.status = $event"
        @edit="entryOpen = true"
        @remove="clearEntry(entry)"
      />
    </div>

    <div class="hidden desk:block">
      <SidebarInfo :info="info" />
    </div>

    <button
      v-if="hasNames"
      class="mt-3 hidden w-full items-center justify-between gap-3 rounded-md bg-elevated px-3 py-2 text-start text-ui text-muted shadow-card transition-colors hover:bg-surface-hover desk:flex"
      type="button"
      data-names-button
      @click="namesOpen = true"
    >
      <span>{{ text.detail.altNames }}</span>
      <span class="inline-flex shrink-0 items-center gap-1 text-accent-text">
        {{ text.detail.moreNames }}
        <Icon name="alt-arrow-right-linear" :size="14" />
      </span>
    </button>

    <SidebarNames v-model:open="namesOpen" :names="names" />

    <template v-if="site.features.account">
      <EntryDialog
        v-model:open="entryOpen"
        :title="title"
        :total-episodes="totalEpisodes"
        :statuses="statuses"
        :entry="entry"
        @save="saveEntry"
        @remove="clearEntry(entry)"
      />
      <CommentsDialog v-model:open="commentsOpen" />
    </template>
  </aside>
</template>
