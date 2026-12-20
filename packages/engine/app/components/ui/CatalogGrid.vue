<script setup lang="ts">
import type { PosterItem } from "../../../shared/lib/poster-item";
import PosterCard from "../PosterCard.vue";
import CatalogRow from "./CatalogRow.vue";

const props = withDefaults(
  defineProps<{ cards: PosterItem[]; ranked?: boolean; rankLimit?: number }>(),
  { ranked: false, rankLimit: 10 },
);

const { view } = useCatalogUi();

const rankAt = (index: number): number | undefined =>
  props.ranked && index < props.rankLimit ? index + 1 : undefined;
</script>

<template>
  <ol
    v-show="view === 'grid'"
    class="grid grid-cols-4 gap-x-2 gap-y-4 pt-1 desk:grid-cols-[repeat(auto-fill,minmax(165px,1fr))] desk:gap-x-3 desk:gap-y-5"
  >
    <PosterCard
      v-for="(card, index) in cards"
      :key="card.key"
      :card="card"
      :rank="rankAt(index)"
      :show-badge="false"
      :priority="index < 6"
    />
  </ol>

  <ul v-show="view === 'list'" class="flex flex-col pt-2">
    <CatalogRow v-for="(card, index) in cards" :key="card.key" :card="card" :rank="rankAt(index)" />
  </ul>
</template>
