<script setup lang="ts">
import type { PosterItem } from "../../shared/lib/poster-item";

withDefaults(defineProps<{ cards: PosterItem[]; priorityCount?: number }>(), {
  priorityCount: 6,
});
</script>

<template>
  <ol
    class="grid grid-cols-4 gap-x-2 gap-y-4 pt-1 desk:grid-cols-[repeat(auto-fill,minmax(165px,1fr))] desk:gap-x-3 desk:gap-y-5"
  >
    <PosterCard
      v-for="(card, index) in cards"
      :key="card.key"
      :card="card"
      :priority="index < priorityCount"
    />
  </ol>
</template>
